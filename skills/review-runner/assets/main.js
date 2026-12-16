(function () {
  var R = window.Runner, ui = R.ui, P = R.data.project;
  function $(id) { return document.getElementById(id); }
  document.title = R.tr('review') + ' · ' + P.name + ' · ' + R.data.source.label;
  $('brand').textContent = P.name;
  $('brand-dot').textContent = (P.name.match(/[A-Za-z0-9À-ÿ]/) || ['•'])[0].toUpperCase();
  $('theme').innerHTML = R.ICON.moon;
  $('exp').innerHTML = R.ICON.dl + R.tr('exportBtn');
  $('crumb').textContent = R.data.source.kind + ' ' + R.data.source.label;
  R.start({
    sidebarEl: $('side'),
    render: function (it) {
      $('head').innerHTML = ui.head(it);
      $('explain').innerHTML = ui.explain(it);
      $('steps').innerHTML = ui.wrap('steps', it);
      $('verdict').innerHTML = ui.wrap('verdict', it, 'span');
      $('notes').innerHTML = ui.notes(it);
      $('shots').innerHTML = ui.wrap('shots', it);
      $('main').scrollTop = 0;
    }
  });
})();
