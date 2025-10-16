(function(){
  'use strict';

  function safeParse(key){
    try{
      return JSON.parse(localStorage.getItem(key)) || [];
    }catch(e){
      return [];
    }
  }
  function safeSet(key, val){
    try{
      localStorage.setItem(key, JSON.stringify(val));
    }catch(e){}
  }

  function escapeHtml(text){
    if (text === null || text === undefined) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function debounce(fn, wait){
    let t;
    return function(){
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(()=>fn.apply(this, args), wait);
    };
  }

  function initSlick(){
    if (!$('.mi-carrusel').length || !$.fn.slick) return;
    if ($('.mi-carrusel').data('slick')) return;
    $('.mi-carrusel').slick({
      slidesToShow: 3,
      slidesToScroll: 1,
      autoplay: true,
      autoplaySpeed: 2600,
      dots: true,
      arrows: true,
      infinite: true,
      centerMode: true,
      pauseOnHover: true,
      speed: 600,
      prevArrow: '<button type="button" class="slick-prev" aria-label="Anterior">⟵</button>',
      nextArrow: '<button type="button" class="slick-next" aria-label="Siguiente">⟶</button>',
      responsive: [
        { breakpoint: 1024, settings: { slidesToShow: 2 } },
        { breakpoint: 768, settings: { slidesToShow: 1 } }
      ]
    });
  }

  $(document).ready(function(){

    initSlick();

    const $hamb = $('.hamb-icon');
    const $menu = $('.menu');
    const $body = $('html,body');
    const allPanels = $('main#main .panel');

    function updateMenuAria(){
      const hidden = !$menu.hasClass('show');
      $menu.attr('aria-hidden', String(hidden));
    }
    updateMenuAria();

    $hamb.on('click', function(){
      const expanded = $(this).attr('aria-expanded') === 'true';
      $(this).attr('aria-expanded', String(!expanded));
      $menu.toggleClass('show');
      updateMenuAria();
      if ($menu.hasClass('show')){
        setTimeout(()=> $menu.find('a').first().focus(), 120);
      } else {
        $hamb.focus();
      }
    });

    $menu.on('click', 'a', function(){
      if ($menu.hasClass('show')){
        $menu.removeClass('show');
        $hamb.attr('aria-expanded','false');
        updateMenuAria();
      }
    });

    $('a[href^="#"]').on('click', function(e){
      const target = this.hash;
      if (!target) return;
      e.preventDefault();
      showSectionById(target, true);
    });

    function renderContactos(){
      const contactos = safeParse('contactos');
      const $out = $('#contactos-guardados');
      if (!$out.length) return;
      if (!contactos.length){
        $out.html('<p style="color:var(--muted)">No hay contactos guardados.</p>');
        return;
      }
      let html = '<h3>Contactos guardados</h3><ul>';
      contactos.forEach(c => {
        html += `<li><strong>${escapeHtml(c.nombre)}</strong> — ${escapeHtml(c.email)}<br><span class="muted">${escapeHtml(c.mensaje)}</span></li>`;
      });
      html += '</ul>';
      $out.html(html);
    }

    $('#form-contacto').on('submit', function(e){
      e.preventDefault();
      const nombre = String($('#nombre').val()||'').trim();
      const email = String($('#email').val()||'').trim();
      const mensaje = String($('#mensaje').val()||'').trim();
      const $msg = $('#mensaje-exito');
      if (!nombre || !email || !mensaje){
        if ($msg.length) $msg.text('Completa todos los campos.').css('color','#ffb86b');
        return;
      }
      const contactos = safeParse('contactos');
      contactos.push({ nombre, email, mensaje });
      safeSet('contactos', contactos);
      if ($msg.length) $msg.text('¡Mensaje enviado con éxito!').css('color','#28a745');
      this.reset();
      renderContactos();
      setTimeout(()=> $msg.fadeOut(800, ()=> $msg.show().text('')), 2200);
    });

    renderContactos();

    function renderComentarios(){
      const comentarios = safeParse('comentarios');
      const $out = $('#comentarios-lista');
      if (!$out.length) return;
      if (!comentarios.length){
        $out.html('<p style="color:var(--muted)">Sé el primero en comentar.</p>');
        return;
      }
      let html = '';
      comentarios.forEach(c => {
        html += `<div class="comentario"><strong>${escapeHtml(c.nombre)}</strong><p>${escapeHtml(c.mensaje)}</p></div>`;
      });
      $out.html(html);
    }

    $('#form-comentarios').on('submit', function(e){
      e.preventDefault();
      const nombre = String($('#nombre-com').val()||'').trim();
      const mensaje = String($('#mensaje-com').val()||'').trim();
      if (!nombre || !mensaje) return;
      const comentarios = safeParse('comentarios');
      comentarios.push({ nombre, mensaje });
      safeSet('comentarios', comentarios);
      this.reset();
      renderComentarios();
      const $target = $('#comentarios');
      if ($target.length) $body.animate({ scrollTop: $target.offset().top - 12 }, 400);
    });

    renderComentarios();

    $(document).on('keydown', function(e){
      if (e.key === 'Escape' && $menu.hasClass('show')){
        $menu.removeClass('show');
        $hamb.attr('aria-expanded','false');
        updateMenuAria();
        $hamb.focus();
      }
    });

    function showSectionById(id, pushHash){
      if (!id) id = '#inicio';
      allPanels.addClass('hidden').attr('aria-hidden','true');
      const $target = $(id);
      if ($target.length){
        $target.removeClass('hidden').attr('aria-hidden','false');
        setTimeout(()=> { $body.animate({ scrollTop: $target.offset().top - 10 }, 350); $target.attr('tabindex','-1').focus(); }, 50);
      }
      $('.menu a').removeClass('active');
      $(`.menu a[href="${id}"]`).addClass('active');
      if (pushHash){
        try{
          history.replaceState(null, '', id);
        }catch(e){
          location.hash = id;
        }
      }
    }

    const initialHash = window.location.hash || '#inicio';
    allPanels.addClass('hidden').attr('aria-hidden','true');
    showSectionById(initialHash, false);

    $('.menu').on('click','a', function(e){
      const href = $(this).attr('href');
      if (href && href.startsWith('#')){
        e.preventDefault();
        showSectionById(href, true);
        if ($menu.hasClass('show')){
          $menu.removeClass('show');
          $hamb.attr('aria-expanded','false');
          updateMenuAria();
        }
      }
    });

    $(window).on('hashchange', function(){
      const h = window.location.hash || '#inicio';
      showSectionById(h, false);
    });

    const ensureFooter = debounce(function(){
      const docH = $(window).height();
      const bodyH = $('body').height();
      $('footer').css('position', 'relative');
      if (bodyH < docH) {
        $('footer').css('margin-top', (docH - bodyH) > 0 ? '0px' : '');
      }
    }, 120);

    $(window).on('resize load', ensureFooter);
    ensureFooter();

    if ('IntersectionObserver' in window && $('.mi-carrusel').length){
      const obs = new IntersectionObserver(function(entries){
        entries.forEach(entry => {
          if (entry.isIntersecting){
            initSlick();
            obs.disconnect();
          }
        });
      }, { root: null, threshold: 0.1 });
      obs.observe(document.querySelector('.mi-carrusel'));
    }

  });
})();
