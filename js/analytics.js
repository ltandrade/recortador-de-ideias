/*
 * Google Analytics com consentimento.
 * - Só roda no site publicado (ltandrade.github.io); local e em prévias não carrega nada.
 * - Nada é enviado antes de a pessoa aceitar no aviso. Recusar não carrega o Google.
 * - Eventos enviados: só nomes de ações e de modos/idiomas. O texto que a pessoa escreve nunca sai do navegador.
 */
(function (root) {
  'use strict';
  const TAG_ID = 'GTM-NVSLM327';
  const HOST_OK = /(^|\.)ltandrade\.github\.io$/;
  const CHAVE = 'recortador_consentimento';

  const ativo = HOST_OK.test(location.hostname);
  let carregado = false;

  const ler = () => { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } };
  const gravar = v => { try { localStorage.setItem(CHAVE, v); } catch (e) { /* sem armazenamento */ } };

  function carrega() {
    if (carregado) return;
    carregado = true;
    root.dataLayer = root.dataLayer || [];
    root.gtag = function () { root.dataLayer.push(arguments); };
    root.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    root.gtag('js', new Date());
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + TAG_ID;
    document.head.appendChild(s);
  }

  function mostraAviso(mostrar) {
    const el = document.getElementById('cookies');
    if (el) el.hidden = !mostrar;
  }

  function escolhe(valor) {
    gravar(valor);
    mostraAviso(false);
    if (valor === 'sim') carrega();
    else if (carregado && root.gtag) root.gtag('consent', 'update', { analytics_storage: 'denied' });
  }

  function inicia() {
    const link = document.getElementById('bCookies');
    if (!ativo) { if (link) link.hidden = true; return; }
    const escolha = ler();
    if (escolha === 'sim') carrega();
    else if (escolha !== 'nao') mostraAviso(true);
    const sim = document.getElementById('cSim'), nao = document.getElementById('cNao');
    if (sim) sim.addEventListener('click', () => escolhe('sim'));
    if (nao) nao.addEventListener('click', () => escolhe('nao'));
    if (link) link.addEventListener('click', e => { e.preventDefault(); mostraAviso(true); });
  }

  // Ex.: Analytics.evento('embaralhar', { modo: 'verbasizer' })
  function evento(nome, params) {
    if (!ativo || !carregado || !root.gtag) return;
    root.gtag('event', nome, params || {});
  }

  root.Analytics = { evento, inicia, get ativo() { return ativo; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia);
  else inicia();
})(window);
