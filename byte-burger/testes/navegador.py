#!/usr/bin/env python3
"""Testa a entrega real via WebDriver; apenas biblioteca padrão Python.
Pré-requisitos de QA: Firefox e geckodriver disponíveis no PATH.
Não instala nem adiciona dependências à aplicação.
"""
import base64
import hashlib
import json
from pathlib import Path
import os
import shutil
import socket
import struct
import subprocess
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

RAIZ = Path(__file__).resolve().parents[1]
EVIDENCIAS = RAIZ / 'docs' / 'evidencias'


class CanalBidi:
    """Canal WebSocket mínimo para observar logs reais antes da navegação."""
    def __init__(self, url):
        destino = urllib.parse.urlsplit(url)
        self.socket = socket.create_connection((destino.hostname, destino.port), timeout=10)
        chave = base64.b64encode(os.urandom(16)).decode()
        pedido = (f'GET {destino.path} HTTP/1.1\r\nHost: {destino.netloc}\r\n'
                  f'Upgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {chave}\r\n'
                  'Sec-WebSocket-Version: 13\r\n\r\n')
        self.socket.sendall(pedido.encode())
        resposta = b''
        while b'\r\n\r\n' not in resposta:
            resposta += self.socket.recv(1)
        esperado = base64.b64encode(hashlib.sha1((chave + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode()).digest())
        assert b'101 Switching Protocols' in resposta and esperado in resposta, resposta.decode()
        self.identificador = 0
        self.eventos = []
        self.comandar('session.subscribe', {'events': ['log.entryAdded']})

    def comandar(self, metodo, parametros):
        self.identificador += 1
        self.enviar({'id': self.identificador, 'method': metodo, 'params': parametros})
        while True:
            resposta = self.receber()
            if resposta.get('id') == self.identificador:
                assert resposta.get('type') == 'success', resposta
                return resposta.get('result')
            self.eventos.append(resposta)

    def enviar(self, dados):
        conteudo = json.dumps(dados).encode()
        mascara = os.urandom(4)
        tamanho = len(conteudo)
        cabecalho = bytes([0x81, 0x80 | min(tamanho, 126)])
        if tamanho >= 126:
            cabecalho += struct.pack('!H', tamanho)
        self.socket.sendall(cabecalho + mascara + bytes(v ^ mascara[i % 4] for i, v in enumerate(conteudo)))

    def ler(self, tamanho):
        dados = b''
        while len(dados) < tamanho:
            parte = self.socket.recv(tamanho - len(dados))
            if not parte:
                raise RuntimeError('Canal BiDi encerrado inesperadamente')
            dados += parte
        return dados

    def receber(self):
        cabecalho = self.ler(2)
        tamanho = cabecalho[1] & 127
        if tamanho == 126:
            tamanho = struct.unpack('!H', self.ler(2))[0]
        if tamanho == 127:
            tamanho = struct.unpack('!Q', self.ler(8))[0]
        return json.loads(self.ler(tamanho))

    def coletar(self):
        eventos = self.eventos.copy()
        self.socket.settimeout(.3)
        try:
            while True:
                eventos.append(self.receber())
        except socket.timeout:
            return eventos
        finally:
            self.socket.settimeout(10)


def executar():
    if not shutil.which('geckodriver') or not shutil.which('firefox'):
        raise SystemExit('Firefox e geckodriver são necessários para esta verificação opcional.')
    with socket.socket() as reserva:
        reserva.bind(('127.0.0.1', 0))
        porta = reserva.getsockname()[1]
    base = f'http://127.0.0.1:{porta}'
    sessao = None
    canal = None
    resultados = []
    capturas = []
    with tempfile.TemporaryFile() as log:
        driver = '/snap/firefox/current/usr/lib/firefox/geckodriver' if Path('/snap/firefox/current/usr/lib/firefox/geckodriver').exists() else 'geckodriver'
        argumentos = [driver, '--host', '127.0.0.1', '--port', str(porta)]
        comum_snap = Path.home() / 'snap/firefox/common'
        perfil = tempfile.TemporaryDirectory(prefix='byte-burger-qa-', dir=comum_snap if comum_snap.exists() else None)
        argumentos += ['--profile-root', perfil.name]
        processo = subprocess.Popen(argumentos, stdout=log, stderr=log)
        def requisitar(metodo, caminho, dados=None):
            corpo = json.dumps(dados).encode() if dados is not None else None
            req = urllib.request.Request(base + caminho, data=corpo, method=metodo, headers={'Content-Type': 'application/json'})
            try:
                with urllib.request.urlopen(req, timeout=45) as resposta:
                    return json.load(resposta)['value']
            except urllib.error.HTTPError as erro:
                raise RuntimeError(erro.read().decode()) from erro
        try:
            for _ in range(50):
                try:
                    requisitar('GET', '/status')
                    break
                except urllib.error.URLError:
                    time.sleep(.1)
            capacidades = requisitar('POST', '/session', {'capabilities': {'alwaysMatch': {
                'browserName': 'firefox', 'webSocketUrl': True,
                'moz:firefoxOptions': {'args': ['-headless']}
            }}})
            sessao = capacidades['sessionId']
            prefixo = '/session/' + sessao
            canal = CanalBidi(capacidades['capabilities']['webSocketUrl'])

            def js(codigo, *args):
                return requisitar('POST', prefixo + '/execute/sync', {'script': codigo, 'args': list(args)})

            def conferir(nome, codigo):
                assert js('return Boolean(' + codigo + ');'), nome
                resultados.append(nome)
                print('OK:', nome, flush=True)

            def clicar(seletor):
                elemento = requisitar('POST', prefixo + '/element', {'using': 'css selector', 'value': seletor})
                identificador = elemento['element-6066-11e4-a52e-4f735466cecf']
                requisitar('POST', prefixo + '/element/' + identificador + '/click', {})

            def preencher(seletor, valor):
                js("const e=document.querySelector(arguments[0]); e.value=arguments[1]; e.dispatchEvent(new Event('input',{bubbles:true})); e.dispatchEvent(new Event('change',{bubbles:true}));", seletor, valor)

            contexto = requisitar('GET', prefixo + '/window')

            def dimensao(largura, altura):
                requisitar('POST', prefixo + '/window/rect', {'width': max(largura, 500), 'height': altura + 86})
                canal.comandar('browsingContext.setViewport', {'context': contexto, 'viewport': {'width': largura, 'height': altura}})
                assert js('return innerWidth;') == largura, 'Viewport real diferente do solicitado'

            def captura(nome):
                js('window.scrollTo(0,0);')
                imagem = requisitar('GET', prefixo + '/moz/screenshot/full')
                EVIDENCIAS.mkdir(parents=True, exist_ok=True)
                (EVIDENCIAS / nome).write_bytes(base64.b64decode(imagem))
                capturas.append(nome)

            def montar(nome='João', lanche='Byte Bacon', tamanho='g', quantidade='2', entrega='delivery', horario='19:30'):
                preencher('#nome', nome)
                preencher('#telefone', '(85) 99999-9999')
                preencher('#lanche', lanche)
                clicar('#tamanho-' + tamanho)
                preencher('#quantidade', quantidade)
                clicar('#entrega-' + entrega)
                preencher('#horario', horario)

            dimensao(1440, 1000)
            requisitar('POST', prefixo + '/url', {'url': (RAIZ / 'dist/index.html').as_uri()})
            conferir('Entrega abre por file:// e inicializa sem pedidos', "location.protocol==='file:' && document.querySelectorAll('.card-pedido').length===0 && document.querySelector('#contador').textContent==='Nenhum pedido registrado'")
            conferir('Valores iniciais, pimenta e subtotal zerados', "document.querySelector('#quantidade').value==='1' && document.querySelector('#valor-pimenta').textContent==='0' && /0,00/.test(document.querySelector('#subtotal-tempo-real').textContent)")
            conferir('Todos os campos têm labels e IDs únicos', "Array.from(document.querySelectorAll('input,select,textarea')).every(e=>e.labels.length>0) && new Set(Array.from(document.querySelectorAll('[id]'),e=>e.id)).size===document.querySelectorAll('[id]').length")
            captura('desktop-vazio.png')

            # Teclado real: Tab alcança o link de salto e Enter move para Nome.
            js('document.activeElement.blur();')
            requisitar('POST', prefixo + '/actions', {'actions': [{'type': 'key', 'id': 'teclado', 'actions': [
                {'type': 'keyDown', 'value': '\ue004'}, {'type': 'keyUp', 'value': '\ue004'}]}]})
            conferir('Teclado: link para pular conteúdo é o primeiro foco visível', "document.activeElement.classList.contains('pular-conteudo') && getComputedStyle(document.activeElement).outlineStyle!=='none'")
            requisitar('POST', prefixo + '/actions', {'actions': [{'type': 'key', 'id': 'teclado', 'actions': [
                {'type': 'keyDown', 'value': '\ue007'}, {'type': 'keyUp', 'value': '\ue007'}]}]})
            conferir('Teclado: atalho de conteúdo foca o nome', "document.activeElement.id==='nome'")
            js('document.querySelector("#pimenta").focus();')
            requisitar('POST', prefixo + '/actions', {'actions': [{'type': 'key', 'id': 'teclado', 'actions': [
                {'type': 'keyDown', 'value': '\ue014'}, {'type': 'keyUp', 'value': '\ue014'}]}]})
            conferir('Teclado: seta atualiza range e indicador nativos', "document.querySelector('#pimenta').value==='1' && document.querySelector('#valor-pimenta').textContent==='1'")
            preencher('#pimenta', '5')
            conferir('Pimenta máxima: indicador 5 sem alterar o preço', "document.querySelector('#valor-pimenta').textContent==='5' && /0,00/.test(document.querySelector('#subtotal-tempo-real').textContent)")
            clicar('#btn-limpar')
            js('document.querySelector("#nome").focus();')
            focos = []
            for _ in range(35):
                requisitar('POST', prefixo + '/actions', {'actions': [{'type': 'key', 'id': 'teclado', 'actions': [
                    {'type': 'keyDown', 'value': '\ue004'}, {'type': 'keyUp', 'value': '\ue004'}]}]})
                ativo = js('return document.activeElement.id;')
                focos.append(ativo)
                if ativo == 'btn-limpar':
                    break
            esperados = ['telefone', 'lanche', 'quantidade', 'tamanho-p', 'adicional-bacon', 'adicional-queijo', 'adicional-ovo', 'adicional-cheddar', 'adicional-cebola', 'pimenta', 'entrega-retirada', 'horario', 'observacoes', 'btn-adicionar', 'btn-limpar']
            assert all(campo in focos for campo in esperados), focos
            resultados.append('Teclado: Tab percorre todos os campos e ações sem prender foco')

            clicar('#btn-adicionar')
            conferir('Formulário vazio: cinco mensagens e nenhum cartão', "document.querySelectorAll('#mensagens p').length===5 && document.querySelectorAll('.card-pedido').length===0 && document.activeElement.id==='nome'")
            conferir('Erros têm classe, aria-invalid e descrição associada', "Array.from(document.querySelectorAll('.erro')).every(e=>e.getAttribute('aria-invalid')==='true' && document.getElementById(e.getAttribute('aria-describedby')))")
            captura('desktop-invalido.png')
            clicar('#btn-adicionar')
            conferir('Nova tentativa remove erros anteriores sem duplicar mensagens', "document.querySelectorAll('#mensagens p').length===5")
            montar(nome='   ')
            clicar('#btn-adicionar')
            conferir('Nome com apenas espaços bloqueia cartão', "document.querySelectorAll('#mensagens p').length===1 && document.querySelector('#nome').classList.contains('erro') && document.querySelectorAll('.card-pedido').length===0")
            preencher('#nome', 'João')
            for quantidade in ['', '0', '-1', '11', '1.5']:
                preencher('#quantidade', quantidade)
                clicar('#btn-adicionar')
                conferir('Quantidade inválida ' + repr(quantidade), "document.querySelectorAll('.card-pedido').length===0 && document.querySelector('#quantidade').classList.contains('erro') && /0,00/.test(document.querySelector('#subtotal-tempo-real').textContent)")
            preencher('#quantidade', '2')
            clicar('#adicional-bacon')
            clicar('#adicional-ovo')
            preencher('#pimenta', '3')
            preencher('#observacoes', 'sem cebola')
            conferir('Subtotal em tempo real do exemplo é R$ 72,00', "/72,00/.test(document.querySelector('#subtotal-tempo-real').textContent) && document.querySelector('#valor-pimenta').textContent==='3'")
            # Ler função real de produção sem expor globais da entrega.
            codigo_formulario = (RAIZ / 'src/js/formulario.js').read_text()
            leitura = js(codigo_formulario + '\nreturn lerFormulario();')
            assert leitura['telefone'] == '(85) 99999-9999' and leitura['adicionais']['nomes'] == ['Bacon', 'Ovo']
            resultados.append('RF02: todos os campos lidos, inclusive telefone opcional')
            clicar('#btn-adicionar')
            conferir('Cartão acadêmico, dados, adicionais e observação corretos', "document.querySelector('.card-pedido').dataset.subtotal==='72' && document.querySelector('.card-pedido h3').textContent==='João — Byte Bacon (G)' && document.querySelectorAll('.card-pedido li').length===2 && document.querySelector('.card-pedido').textContent.includes('Pimenta: 3/5') && document.querySelector('.card-pedido').textContent.includes('Obs.: sem cebola')")
            conferir('Estrutura e ordem do RF05 preservadas', "Array.from(document.querySelector('.card-pedido').children,e=>e.tagName).join(',')==='H3,P,P,UL,P,P,BUTTON'")
            conferir('RF08: reset completo, foco, indicador, subtotal e remoção de erros', "document.activeElement.id==='nome' && document.querySelector('#nome').value==='' && document.querySelector('#telefone').value==='' && document.querySelector('#lanche').value==='' && !document.querySelector('input[name=tamanho]:checked') && !document.querySelector('input[name=entrega]:checked') && !document.querySelector('input[name=adicional]:checked') && document.querySelector('#quantidade').value==='1' && document.querySelector('#pimenta').value==='0' && document.querySelector('#valor-pimenta').textContent==='0' && document.querySelector('#horario').value==='' && document.querySelector('#observacoes').value==='' && !document.querySelector('.erro') && document.querySelector('#mensagens').hidden && /0,00/.test(document.querySelector('#subtotal-tempo-real').textContent)")
            conferir('Contador, total e ocultação do vazio após adicionar', "document.querySelector('#contador').textContent==='1 pedido registrado' && /72,00/.test(document.querySelector('#total-geral').textContent) && document.querySelector('#estado-vazio').hidden")
            captura('desktop-um-pedido.png')
            dimensao(390,844)
            captura('mobile-390.png')
            dimensao(1440,1000)

            # Parcial e seleções nativas.
            preencher('#lanche', 'Byte Classic')
            conferir('Subtotal parcial sem tamanho usa apenas componentes válidos', "/18,00/.test(document.querySelector('#subtotal-tempo-real').textContent)")
            captura('desktop-parcial.png')
            clicar('#btn-limpar')
            conferir('Limpar preserva comanda registrada', "document.querySelectorAll('.card-pedido').length===1 && document.querySelector('#lanche').value===''")
            montar(nome='Maria', lanche='Byte Veggie', tamanho='m', quantidade='1', entrega='retirada', horario='12:00')
            preencher('#telefone', '')
            captura('desktop-selecionado.png')
            clicar('#btn-adicionar')
            conferir('Opcionais ausentes: sem ul e sem observações', "!document.querySelectorAll('.card-pedido')[1].querySelector('ul') && !document.querySelectorAll('.card-pedido')[1].textContent.includes('Obs.:') && document.querySelectorAll('.card-pedido')[1].dataset.subtotal==='24'")
            conferir('Duas comandas: contador e soma 96', "document.querySelector('#contador').textContent==='2 pedidos registrados' && /96,00/.test(document.querySelector('#total-geral').textContent)")

            montar(nome='<img src=x onerror=alert(1)>', lanche='Byte Double', tamanho='p', quantidade='10')
            observacao = 'Detalhe para a cozinha: ' + ('sem cebola, molho separado. ' * 18) + 'X' * 180 + '<script>window.falha=true</script>'
            preencher('#observacoes', observacao)
            clicar('#btn-adicionar')
            conferir('Quantidade máxima e tamanho P: subtotal 290 e total 386', "document.querySelectorAll('.card-pedido')[2].dataset.subtotal==='290' && /386,00/.test(document.querySelector('#total-geral').textContent)")
            conferir('Texto seguro: HTML exibido literalmente, sem elementos injetados', "!document.querySelector('#lista-pedidos img,#lista-pedidos script') && document.querySelectorAll('.card-pedido')[2].textContent.includes('<img src=x onerror=alert(1)>') && !window.falha")
            captura('desktop-varios-pedidos.png')

            # RF07: um atributo do próprio DOM deve governar a próxima soma.
            js("document.querySelector('.card-pedido').dataset.subtotal='80';")
            clicar('.card-pedido:nth-child(2) .btn-remover')
            conferir('Resumo usa DOM como fonte de verdade; remove cartão correspondente', "document.querySelectorAll('.card-pedido').length===2 && /370,00/.test(document.querySelector('#total-geral').textContent) && !document.querySelector('#lista-pedidos').textContent.includes('Maria')")
            js("document.querySelector('.card-pedido').dataset.subtotal='72';")
            # Atualiza após nova remoção (sem chamar função interna).
            clicar('.card-pedido:nth-child(2) .btn-remover')
            conferir('Remoção mantém comanda restante e foco utilizável', "document.querySelectorAll('.card-pedido').length===1 && /72,00/.test(document.querySelector('#total-geral').textContent) && document.activeElement.classList.contains('btn-remover')")

            # Recria observações extensas para teste visual de quebra de linha.
            montar(nome='Ana — pedido com observações', lanche='Byte Classic', tamanho='p', quantidade='1')
            preencher('#observacoes', observacao)
            clicar('#btn-adicionar')
            medidas = []
            for largura, altura in [(1440,1000), (1280,800), (1366,768), (768,1024), (390,844), (320,720)]:
                dimensao(largura, altura)
                medida = js("return {largura:innerWidth,altura:innerHeight,cliente:document.documentElement.clientWidth,conteudo:document.documentElement.scrollWidth};")
                assert medida['conteudo'] <= medida['cliente'], f'Overflow: {medida}'
                conferir(f'Layout {largura}px: colunas e controles dentro da tela', "Array.from(document.querySelectorAll('input,select,textarea,button')).every(e=>{const r=e.getBoundingClientRect();return r.left>=0 && r.right<=document.documentElement.clientWidth;})")
                conferir(f'Layout {largura}px: lateral ou empilhado conforme breakpoint', "(()=>{const a=document.querySelector('.montagem').getBoundingClientRect(),b=document.querySelector('.pedidos').getBoundingClientRect(); return innerWidth>900 ? b.left>=a.right-1 && Math.abs(a.top-b.top)<1 : b.top>=a.bottom-1;})()")
                medidas.append(medida)
                captura(f'layout-{largura}.png')
            dimensao(1440,1000)
            clicar('.card-pedido .btn-remover')
            clicar('.card-pedido .btn-remover')
            conferir('Última remoção restaura vazio, total zero e foco no nome', "document.querySelectorAll('.card-pedido').length===0 && !document.querySelector('#estado-vazio').hidden && document.querySelector('#contador').textContent==='Nenhum pedido registrado' && /0,00/.test(document.querySelector('#total-geral').textContent) && document.activeElement.id==='nome'")
            # Preços modificados no HTML devem ser usados sem uma tabela paralela em JS.
            montar(nome='Pedido por teclado', lanche='Byte Classic', tamanho='p', quantidade='1')
            js("document.querySelector('#lanche option:checked').dataset.preco='20'; document.querySelector('#lanche').dispatchEvent(new Event('change',{bubbles:true}));")
            conferir('Preços são lidos de dataset.preco para o subtotal', "/20,00/.test(document.querySelector('#subtotal-tempo-real').textContent)")
            js('document.querySelector("#btn-adicionar").focus();')
            requisitar('POST', prefixo + '/actions', {'actions': [{'type': 'key', 'id': 'teclado', 'actions': [
                {'type': 'keyDown', 'value': '\ue007'}, {'type': 'keyUp', 'value': '\ue007'}]}]})
            conferir('Teclado: Enter registra e reutiliza preço recebido do DOM', "document.querySelector('.card-pedido').dataset.subtotal==='20' && document.activeElement.id==='nome'")
            requisitar('POST', prefixo + '/refresh', {})
            conferir('Recarregar apaga pedidos sem persistência', "document.querySelectorAll('.card-pedido').length===0 && document.querySelector('#contador').textContent==='Nenhum pedido registrado'")
            conferir('Recursos são locais, sem HTTP ou HTTPS', "performance.getEntriesByType('resource').every(e=>!/^https?:/.test(e.name))")
            eventos = canal.coletar()
            erros = [e for e in eventos if e.get('method')=='log.entryAdded' and e['params'].get('level')=='error']
            assert not erros, json.dumps(erros, ensure_ascii=False)
            resultados.append('BiDi: nenhum erro de JavaScript/console durante a sessão')
            relatorio = {'navegador': capacidades['capabilities']['browserName'] + ' ' + capacidades['capabilities']['browserVersion'],
                         'protocolo': 'file://', 'verificacoes': resultados, 'total': len(resultados),
                         'dimensoes': medidas, 'capturas': capturas, 'erros_console': erros}
            (EVIDENCIAS / 'resultado-navegador.json').write_text(json.dumps(relatorio, ensure_ascii=False, indent=2) + '\n')
            print(f'Concluído: {len(resultados)} verificações; {len(capturas)} capturas reais.', flush=True)
        finally:
            if canal:
                canal.socket.close()
            if sessao:
                requisitar('DELETE', '/session/' + sessao)
            try:
                processo.terminate()
                processo.wait(timeout=15)
            except PermissionError:
                print('Driver Snap não permite sinal pelo sandbox; sessão do navegador encerrada via WebDriver.', flush=True)
            perfil.cleanup()


if __name__ == '__main__':
    executar()
