"""Prueba de extremo a extremo de ProtocoloIA 2 con IA simulada.  NODE_MODULES=… python3 tests/smoke_test.py [carpeta_capturas]"""
import asyncio, sys, pathlib, json, os, re, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from forja_test import Harness
ROOT = pathlib.Path(__file__).resolve().parent.parent; TMP = pathlib.Path(tempfile.mkdtemp()); CAP = sys.argv[1] if len(sys.argv) > 1 else None
AXE = pathlib.Path(os.environ.get('NODE_MODULES', '')) / 'axe-core/axe.min.js'
modo = {'v': 'ok'}
async def reply(prov, system, user, info):
    if modo['v'] == 'saldo': return ('err', 429, '{"error":{"code":"insufficient_quota","message":"You exceeded your current quota"}}')
    if '"acierto"' in user: return ('j', {'acierto': 'Hay pregunta', 'cita': 'cita inventada que no está en ninguna parte del texto', 'preguntas': ['¿Uno?', '¿Dos?', '¿Tres?'], 'siguiente': 'Revisa'})
    if '"observaciones"' in user: return ('j', {'observaciones': [{'seccion': 'metodo', 'tipo': 'mejora', 'texto': 'Explica el censo <img src=x onerror=alert(1)>', 'cita': 'El universo son los 62 alumnos de los dos grupos'}, {'seccion': 'plant', 'tipo': 'mejora', 'texto': 'El 87 % falla', 'cita': 'frase completamente inventada por la máquina'}, {'seccion': 'zzz', 'texto': 'fuera'}]})
    if '"criterios"' in user: return ('j', {'criterios': [{'id': 'resp', 'valor': 'si', 'texto': 'Bien', 'cita': 'porque la escuela ya registra la asistencia'}, {'id': 'razon', 'valor': 'si', 'texto': 'Mentira', 'cita': 'esto no lo dijo nunca nadie aquí'}], 'repregunta': '¿Y si falta el registro?'})
    if '"frases"' in user:
        c = re.findall(r'\(código (\w+)\)', user); return ('j', {'titulo': 'Caso IA', 'frases': [{'texto': f'Frase {i}', 'error': c[i] if i < 2 else '', 'explicacion': 'x'} for i in range(5)]})
    return ('t', 'ok')
async def main():
    mal = []
    def ck(n, c, e=''):
        print('✓' if c else '✕', n, '' if c else e); (None if c else mal.append(n))
    async with Harness(ROOT / 'index.html', reply) as h:
        p = h.page; ev = p.evaluate
        ck('CSP bloquea otros orígenes', await h.csp_bloquea()); ck('sin huecos de traducción (HTML)', await h.faltan_traducciones() == [], str(await h.faltan_traducciones()))
        for pr in ('openai', 'gemini', 'anthropic'): ck('modelos ' + pr, len(await h.modelos(pr)) > 1)
        await p.keyboard.press('Escape'); await ev("Object.keys(localStorage).forEach(k=>localStorage.removeItem(k))")
        # trabajo propio + ejemplo aparte
        await p.click('#btnStart'); ck('empezar lleva a la pregunta', await ev('step') == 2)
        await p.fill('#f_preg_que', 'el sueño'); await p.fill('#f_preg_quien', 'el alumnado'); await p.click('[data-a=usaPreg]'); ck('pregunta armada', 'el sueño en el alumnado' in await ev('S.preg.texto'), await ev('S.preg.texto'))
        await p.click('[data-a=verbo][data-v=Comparar]'); await p.keyboard.type('las horas de sueño por grupo'); ck('objetivo escrito y revisado', 'observable' in await p.inner_text('[id^=vo_]'), await p.inner_text('[id^=vo_]'))
        await p.wait_for_timeout(700); await p.click('#goHome'); await p.click('#btnEjemplo'); await p.wait_for_timeout(300)
        ck('ejemplo sin clave: mapa con huecos', await ev('coherencia(S).h.length') >= 3 and await p.locator('#mapa path').count() == 8, str(await ev('coherencia(S).h')))
        E = await ev("Object.fromEntries(evalua(S,2026).map(x=>[x.id,x.est]))"); ck('el código detecta los fallos sembrados', all(E[k] == 'no' for k in ('obe', 'var', 'ana', 'bib', 'bibv', 'bibc')) and E['resq'] == 'ok' and E['crod'] == 'ok', str(E))
        await p.click('[data-a=saleEj]'); await p.wait_for_timeout(300); ck('el trabajo propio sigue intacto', 'el sueño' in await ev('S.preg.texto') and not await ev('EJEMPLO'))
        await p.reload(); await p.wait_for_timeout(500); ck('persiste al recargar', 'el sueño' in await ev('S.preg.texto'))
        # recorrido por todas las pantallas e idiomas, registrando textos sin traducir
        await p.click('#btnEjemplo'); await p.wait_for_timeout(200)
        for l in ('es', 'en', 'pt'):
            await h.idioma(l); vac = []
            for js in ["go(0)"] + [f"irSec('{s}','{q}')" for s in await ev('IDS') for q in 'epw'] + [f"irLab('{x}')" for x in ('preg', 'vars', 'gantt', 'refs', 'muestra')] + [f"A.modoM('{m}')" for m in ('media', 'cual', 'censo', 'prop')] + ["A.simula()", "go(3)", "go(4)", "A.pr('rep')", "A.pr('prog')", "go(5)", "U.rev='comp';go(6)", "A.rv('ia')", "A.rv('ver')", "A.rv('des')", "go(7)", "A.guia()", "A.importa()"]:
                await ev(js); tx = await ev("document.querySelector('.screen.on').innerText + [...document.querySelectorAll('.modal.on')].map(m=>m.innerText).join()")
                if 'undefined' in tx or 'NaN' in tx or '[object' in tx: vac.append(js)
                if l != 'es': vac += [js + ' → ' + k for k in await ev("(tx=>Object.keys(TR).filter(k=>k.length>14&&/ /.test(k)&&I18N[LANG][k]!==k&&!/[{]/.test(k)&&tx.includes(k)))", tx)]
            await p.keyboard.press('Escape'); ck(f'todas las pantallas en {l}', not vac, str(vac[:8]))
            ck(f'ejemplo en {l}: pregunta dentro del resumen', await ev("evalua(S).find(x=>x.id==='resq').est") == 'ok')
        await h.idioma('es')
        # accesibilidad
        if AXE.exists():
            await p.emulate_media(reduced_motion='reduce')
            ax = AXE.read_text(); 
            for l in ('es', 'en', 'pt'):
                await h.idioma(l); v = {}
                for js in ["go(0)", "irSec('metodo','e')", "A.duelo('a')", "irSec('metodo','p')", "irSec('justif','w')", "irLab('preg')", "irLab('vars')", "irLab('muestra')", "A.simula()", "irLab('gantt')", "irLab('refs')", "go(3)", "U.pr='caza';go(4)", "go(5)", "A.comite('0')", "U.rev='comp';go(6)", "A.rv('des')", "go(7)", "A.tDemo()", "A.tVer('demo0')", "A.guia()"]:
                    await ev(js); await p.wait_for_timeout(60)
                    r = await ev("async s=>{if(!window.axe)(0,eval)(s);return (await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']})).violations.map(v=>v.id+' '+v.nodes.slice(0,2).map(n=>n.target+' '+(n.any[0]?.message||'').slice(0,130)).join(' | '))}", ax)
                    for x in r: v.setdefault(x, js)
                await p.keyboard.press('Escape'); await ev("TUT.al=[];U.al=null;U.com=null"); ck(f'axe AA sin infracciones ({l})', not v, '\n   '.join(f'{b}: {a}' for a, b in v.items()))
            await h.idioma('es')
        # interacción
        await ev("irSec('resumen','p')"); ck('primero se declara la seguridad', await p.locator('.pt-op:disabled').count() == 6); await p.click('[data-v="it0:3"]'); await p.click('[data-a=resp][data-v="it0:0"]'); ck('respuesta anotada y espaciada', await ev("S.prac.items.it0.c===1&&S.prac.conf.length===1"))
        await ev("irLab('gantt')"); b = p.locator('.gt-b').first; bb = await b.bounding_box(); await p.mouse.move(bb['x'] + 12, bb['y'] + 9); await p.mouse.down(); await p.mouse.move(bb['x'] + 12 + bb['width'], bb['y'] + 9, steps=5); await p.mouse.up(); ck('arrastrar una barra', await ev('S.tareas[0].i') == 4 and await ev("evalua(S).find(x=>x.id==='crod').est") == 'no', str(await ev('S.tareas[0]')))
        await p.keyboard.press('ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); ck('mover y alargar con teclado, sin perder el foco', await ev("S.tareas[0].i===3&&S.tareas[0].d===4&&document.activeElement.dataset.g===S.tareas[0].id"))
        await ev("C.preT('t3',{dataset:{v:'t1'}})"); ck('no permite dependencias circulares', await ev("S.tareas[0].pre") == ''); await p.click('[data-a=golpe]'); ck('imprevisto', 'tres semanas' in await p.inner_text('#v2 .pt-fb'))
        await ev('go(3)'); n = await ev('S.enl.length'); await p.click('[data-v=o3]'); await p.click('[data-v=v3]'); ck('unir en el mapa', await ev("S.enl.includes('o3>v3')")); await p.click('[data-v=v3]'); await p.click('[data-v=a1]'); ck('avisa si la técnica no encaja', 'no es adecuada' in await p.inner_text('#v3'))
        await ev("U.pr='caza';go(4)"); await p.click('[data-a=marca][data-v="1"]'); await p.select_option('[data-c=motivo]', 'verbo'); await p.click('[data-a=marca][data-v="0"]'); await p.select_option('[data-c=motivo][data-v="0"]', 'plazo'); await p.click('[data-a=corrige]'); ck('caza: aciertos y falsas alarmas', await ev("JSON.stringify(S.prac.casos.c1)") == '{"ok":1,"tot":2,"fa":1}')
        await ev("irLab('muestra')"); await p.fill('#mN', '1000'); ck('muestra en vivo', '309' in await p.inner_text('#mRes'), await p.inner_text('#mRes')); await p.click('[data-a=usaMues]'); ck('muestra al método', '309' in await ev("textoSec(S,'metodo')"))
        await ev("irLab('refs')"); await ev("S.secs.biblio='Roediger, H. L., y Karpicke, J. D. (2006). Test-enhanced learning. Psychological Science, 17(3), 249-255. 10.1111/a\\nOtro, B. (2024). Título distinto de verdad. Revista, 2, 3. 10.1111/b\\nNadie, C. (2024). Nada que ver. Revista, 2, 3. 10.1111/c'"); h.crossref = {'10.1111/a': 'Test-Enhanced Learning', '10.1111/b': 'Quantum chromodynamics for beginners'}; await p.click('[data-a=doi]'); await p.wait_for_timeout(700); ck('DOI en Crossref: coincide, no coincide, no existe', await ev("[U.doi['10.1111/a'],U.doi['10.1111/b'],U.doi['10.1111/c']].join()") == 'ok,dif,no', str(await ev('U.doi')))
        # IA simulada
        await ev('A.saleEj()'); await p.wait_for_timeout(200); await p.click('#btnEjemplo'); await p.wait_for_timeout(200); await ev("S.nombre='Ana Ruiz';S.secs.metodo+=' Contacto: Ana Ruiz, ana@uaemex.mx, 722 123 4567.';localStorage.setItem('ia_openai_key','sk-test');U.rev='ia';go(6)")
        await p.click('[data-a=revisa]'); await p.wait_for_selector('#mEnvio.on'); ck('aviso previo con muestra enmascarada', 'Ana' not in await p.inner_text('#envioTxt') and not h.seen); await p.keyboard.press('Escape'); await p.wait_for_timeout(200); ck('Escape cancela el envío', not h.seen)
        await p.click('[data-a=revisa]'); await p.check('#envioOk'); await p.click('#envioSi'); await h.esp('S.rev!==null'); u = h.seen[-1]['user']; ck('no salen nombre, correo ni teléfono', not re.search('Ana|Ruiz, a|uaemex.mx|4567', u), str(re.findall('.{20}(?:Ana|uaemex.mx|4567).{20}', u)))
        ck('cita inventada marcada, sección falsa descartada y cifra nueva avisada', await ev("S.rev.o.map(o=>o.ok).join()") == 'true,false' and await ev("S.rev.nuevos.join()") == '87', str(await ev('S.rev'))); ck('sin inyección de HTML', await p.locator('#v6 img').count() == 0)
        await ev("irSec('resumen','w')"); await p.click('[data-a=tutor]'); await h.esp("S.tut.resumen"); ck('tutor: máximo dos preguntas y cita marcada', await ev("S.tut.resumen.q.length===2&&!S.tut.resumen.ok"))
        await ev("go(5)"); await p.click('[data-a=comite][data-v="1"]'); ck('el comité parte de los huecos', await ev("U.com.qs.filter(q=>q.hueco).length") == 3); await p.fill('#txCom', 'Lo elegí porque la escuela ya registra la asistencia'); await p.click('[data-a=contesta]'); await h.esp('U.com.r[0]'); ck('comité: repregunta y cita verificada', await ev("U.com.qs.length===6&&U.com.r[0].ia.c[0].ok&&!U.com.r[0].ia.c[1].ok"))
        await ev("go(4)"); await p.click('[data-a=casoIA]'); await h.esp('U.casoIA'); ck('caso nuevo con IA validado', await ev("U.casoIA.f.filter(f=>f.e).length") == 2)
        modo['v'] = 'saldo'; await ev("go(6)"); await p.click('[data-a=revisa]'); await h.esp("$('revEst').textContent.includes('saldo')"); ck('error de saldo comprensible y revisión anterior conservada', await ev('S.rev.o.length') == 2); modo['v'] = 'ok'
        await p.reload(); await p.wait_for_timeout(500); ck('al recargar vuelve al trabajo propio', 'el sueño' in await ev('S.preg.texto') and not await ev('EJEMPLO'))
        # versiones, descargas (con CDN bloqueado), tutoría
        h.sin_cdn = True; await p.click('#btnEjemplo'); await p.wait_for_timeout(200); await ev("S.nombre='Ana Ruiz';U.rev='ver';go(6)"); await p.click('[data-a=guardaV]'); await ev("S.secs.capit+=' añadido'"); await p.click('[data-a=ver]'); ck('comparar versiones', 'añadido' in await p.inner_text('.pt-dif ins'))
        await ev("A.rv('des')"); await h.descarga('[data-a=word]', str(TMP / 'p.docx')); await h.descarga('[data-a=informe]', str(TMP / 'i.docx')); await h.descarga('[data-a=expide]', str(TMP / 'e.json'))
        import docx; d = docx.Document(str(TMP / 'p.docx')); ck('Word: 10 secciones, tablas de variables y Gantt', sum(x.style.name == 'Heading 1' for x in d.paragraphs) == 11 and len(d.tables) == 2 and '■' in d.tables[1].rows[1].cells[1].text, str(len(d.tables))); ck('informe Word', len(docx.Document(str(TMP / 'i.docx')).paragraphs) > 20)
        ck('el expediente no lleva la clave', 'sk-test' not in (TMP / 'e.json').read_text()); await ev('A.saleEj()'); await p.wait_for_timeout(200); await ev('TUT.al=[];U.al=null;go(7)')
        async with p.expect_file_chooser() as fc: await p.click('[data-a=tAbre]')
        await (await fc.value).set_files(str(TMP / 'e.json')); await h.esp('TUT.al.length===1'); await p.click('[data-a=tVer]'); await p.fill('#cm_metodo', 'Aclara el censo'); await p.click('[data-a=tCom][data-v=metodo]'); await h.descarga('[data-a=tDev]', str(TMP / 'c.json'))
        await ev("U.rev='des';go(6)")
        async with p.expect_file_chooser() as fc: await p.click('[data-a=abre]')
        await (await fc.value).set_files(str(TMP / 'c.json')); await h.esp("(S.coment.metodo||[]).length===1"); ck('el comentario del tutor llega al estudiante', 'Aclara el censo' in await p.inner_text('#v1'))
        await ev("TUT.al=[];U.al=null;go(7)"); await p.click('[data-a=tDemo]'); await h.descarga('[data-a=tCsv]', str(TMP / 'g.csv')); g = (TMP / 'g.csv').read_text('utf-8'); ck('CSV del grupo', g.startswith('\ufeff') and len(g.strip().split('\n')) == 4)
        (TMP / 'x.json').write_text('{"a":1}')
        async with p.expect_file_chooser() as fc: await p.click('[data-a=tAbre]')
        await (await fc.value).set_files(str(TMP / 'x.json')); await p.wait_for_timeout(300); ck('archivo ajeno rechazado', 'no es un archivo' in await p.inner_text('#toast'))
        # importar Word real
        h.sin_cdn = False; g = docx.Document(); [g.add_paragraph(x) for x in ['1. Resumen', '¿Qué motivos dan?', '2. Objetivos', 'Objetivo general: Describir los motivos.', 'Objetivos específicos:', 'Clasificar los motivos por tipo', '3. Bibliografía', 'Luna, M. (2024). Un libro inventado para probar. Editorial.']]; g.save(str(TMP / 'b.docx')); await ev('A.importa()')
        async with p.expect_file_chooser() as fc: await p.click('[data-a=impFich]')
        await (await fc.value).set_files(str(TMP / 'b.docx')); await h.esp("$('impTx').value.length>50"); await p.click('[data-a=impVa]'); await h.esp('step===6'); ck('importar un Word reparte secciones y objetivos', await ev("S.secs.resumen==='¿Qué motivos dan?'&&S.obj.g.startsWith('Describir')&&S.obj.e.length===1"), str(await ev('[S.secs,S.obj]')))
        # sin red
        await p.context.set_offline(True); await ev("U.sesion=null;U.pr='rep';go(4)"); await p.click('[data-a=empiezaRep]'); ck('el repaso funciona sin red', await p.locator('.pt-op').count() == 3); await p.context.set_offline(False)
        # móvil
        for w in (390, 320):
            for js in ("go(0)", "irSec('metodo','e')", "irSec('metodo','w')", "irLab('preg')", "irLab('vars')", "irLab('gantt')", "irLab('refs')", "irLab('muestra')", "go(3)", "U.pr='caza';go(4)", "A.comite('0')||go(5)", "U.rev='comp';go(6)", "A.rv('des')", "A.tDemo();go(7)", "A.tVer('demo0')||go(7)"):
                for l in ('es', 'en', 'pt') if w == 390 else ('es',):
                    if await h.desborde_movil(f"setLang('{l}');S=montaEjemplo();{'A.tDemo();' if 'tVer' in js else ''}{js}", w): ck(f'móvil {w} {l} {js}', False)
        ck('móvil sin desbordes', not any('móvil 3' in x for x in mal))
        ck('sin errores de página', not h.errors, str(h.errors[:5]))
        if CAP:
            pathlib.Path(CAP).mkdir(exist_ok=True); await ev("TUT.al=[]"); 
            for w, tag in ((1280, 'd'), (390, 'm')):
                c = await h.browser.new_context(viewport={'width': w, 'height': 900}); await c.route('**/*', h._route); g = await c.new_page(); await g.goto(h.index.as_uri()); await g.wait_for_timeout(500)
                for n, js in {'0': "go(0)", '1e': "S=montaEjemplo();irSec('metodo','e');A.duelo('a')", '1w': "irSec('metodo','w')", '2q': "irLab('preg')", '2m': "irLab('muestra');A.simula()", '2g': "irLab('gantt')", '2r': "irLab('refs')", '3': "go(3)", '4': "go(4);A.marca('1')", '5': "go(5);A.comite('0')", '6': "go(6)", '7': "A.tDemo();go(7)"}.items():
                    await g.evaluate(js); await g.wait_for_timeout(150); await g.screenshot(path=f'{CAP}/{tag}{n}.png', full_page=True)
                await c.close()
    print('\nFALLOS:', mal or 'ninguno'); sys.exit(1 if mal else 0)
asyncio.run(main())
