/**
 * Palabras de los textos en español de la app que TAMBIÉN existen en italiano (según el diccionario Morph-it!), aunque la app no las use: de
 * ellas no se puede decir «es una palabra del español». Sacadas el 2026-12-23 comparando los textos con Morph-it! (data/raw/morph-it).
 * La prueba tests/py/test_palabras_espanolas.py avisa si el contenido nuevo trae otra.
 */
export const ALSO_ITALIAN = new Set(`
  accidente alma alteran aman amar amor andar arde arena banda barata barrio bastante bebé blanda blando bolsa bolso borrar busca buscando buscar busco cabra cada calle cambiar
  camino campesino camping canal cantan cantar carrera casi cenar cenaste china chino cita color comete como comparto complete comprar compraste comunican conseguir conseguirlo
  consonante consulta consume contar contarle contesta continuar correr creo cubo dado dame danzar dar darle desnudo detener detiene dirige disparo distinto domicilio domingo dormir
  dormitorio duro elabora embargo entrar entraron entraste equivoca equivocan equivocaron equivoco eran fascinante fiesta fina firmar firme flamencos formulario fresa fui fuman fumar
  ganga general gravidanza guardar gusta gustan gustar han humor idioma importar informar informe instante intenta intentando intentar intente intento invento investigar irte julio
  lamento las lavan lavar lavaste lee leo les lindo listo lobo loca loco los lunar macho mala malo mandar mantener mar medicamento medio mentir metal meter micro mira mirando mire
  molesta molestar molestia morir mostrar mutuo negar negra negro neutro nota nube odiar ola once oscura oscuro oso pagar pagaron pan papa para parando parar partir pelar pelo pensar
  perder pero personal pesar pescar pese pie pila pilotar plano plaza pone ponga pongan pongo preparar presente prestar primaria principal programa propina pueblo quieto rara rata
  realmente recuperar red regalarle regalaste registro repentino resiste respirar restaurante roca romper rostro rota roto salgan salir saliste saltar salvar sana sanar sea sean
  secreto seguir sello sentir significar sin sino siria sol son sonar subir tal tarda tardan tardar tarde tardo temprano tener tenerlo tenga tengan terminar terminaron termine tina
  episodio aviso venda indeciso tokio tomo tonta tonto tormenta uniforme usando usar usarlo vaca validar valor van variar vela vender vengan venir verme verte visitar viva vivido volar votar
`.trim().split(/\s+/));
