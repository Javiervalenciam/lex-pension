const fs = require('fs');
let html = fs.readFileSync('site/servicios.html', 'utf8');

const replacements = [
  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Despido y reintegro<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/laboral_despido.png\" alt=\"Despido y reintegro\" loading=\"lazy\"></figure><h3>Despido y reintegro</h3>' },
  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Liquidacion y acreencias<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/laboral_liquidacion.png\" alt=\"Liquidacion y acreencias\" loading=\"lazy\"></figure><h3>Liquidacion y acreencias</h3>' },
  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Acoso y riesgos laborales<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/laboral_acoso.png\" alt=\"Acoso y riesgos laborales\" loading=\"lazy\"></figure><h3>Acoso y riesgos laborales</h3>' },

  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Afiliacion y traslados<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/seguridad_afiliacion.png\" alt=\"Afiliacion y traslados\" loading=\"lazy\"></figure><h3>Afiliacion y traslados</h3>' },
  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Historia laboral<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/seguridad_historia.png\" alt=\"Historia laboral\" loading=\"lazy\"></figure><h3>Historia laboral</h3>' },
  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Prestaciones economicas<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/seguridad_prestaciones.png\" alt=\"Prestaciones economicas\" loading=\"lazy\"></figure><h3>Prestaciones economicas</h3>' },

  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Derecho de peticion<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/admin_peticion.png\" alt=\"Derecho de peticion\" loading=\"lazy\"></figure><h3>Derecho de peticion</h3>' },
  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Recursos y nulidades<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/admin_recursos.png\" alt=\"Recursos y nulidades\" loading=\"lazy\"></figure><h3>Recursos y nulidades</h3>' },
  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Accion de tutela<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/admin_tutela.png\" alt=\"Accion de tutela\" loading=\"lazy\"></figure><h3>Accion de tutela</h3>' },

  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Cuotas partes pensionales<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/entidades_cuotas.png\" alt=\"Cuotas partes pensionales\" loading=\"lazy\"></figure><h3>Cuotas partes pensionales</h3>' },
  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Bonos pensionales<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/entidades_bonos.png\" alt=\"Bonos pensionales\" loading=\"lazy\"></figure><h3>Bonos pensionales</h3>' },
  { search: /<div class=\"tarjeta__icono\" aria-hidden=\"true\">.*?<\/div><h3>Acompanamiento FONPET<\/h3>/g, replace: '<figure class=\"tarjeta__imagen\"><img src=\"assets/images/servicios/entidades_fonpet.png\" alt=\"Acompanamiento FONPET\" loading=\"lazy\"></figure><h3>Acompanamiento FONPET</h3>' }
];

replacements.forEach(r => { html = html.replace(r.search, r.replace); });
fs.writeFileSync('site/servicios.html', html, 'utf8');
console.log('Done!');
