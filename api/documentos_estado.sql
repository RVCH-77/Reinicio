-- Documentos por estado generados desde ESTADOS DE LA REPUBLICA.zip
-- Copia los PDFs a api/uploads/documentacion/ y ejecuta este script en la BD reinicio

CREATE TABLE IF NOT EXISTS documentos_estado (
  id INT AUTO_INCREMENT PRIMARY KEY,
  estado VARCHAR(120) NOT NULL,
  titulo VARCHAR(255) NOT NULL,
  archivo VARCHAR(255) NOT NULL,
  publicado TINYINT(1) NOT NULL DEFAULT 1,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Aguascalientes', 'Codigo civil AGS', 'aguascalientes-codigo-civil-ags.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Aguascalientes', 'Codigo penal AGS', 'aguascalientes-codigo-penal-ags.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Baja California', 'Codigo Civil Baja California', 'baja-california-codigo-civil-baja-california.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Baja California', 'Codigo Penal Baja California', 'baja-california-codigo-penal-baja-california.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Baja California Sur', 'Código Civil Baja California Sur', 'baja-california-sur-codigo-civil-baja-california-sur.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Baja California Sur', 'Código Penal Baja California Sur', 'baja-california-sur-codigo-penal-baja-california-sur.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Campeche', 'Codigo Civil Campeche', 'campeche-codigo-civil-campeche.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Campeche', 'Codigo Penal Campeche', 'campeche-codigo-penal-campeche.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Ciudad de México', 'Codigo Civil CDMX', 'ciudad-de-mexico-codigo-civil-cdmx.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Ciudad de México', 'Codigo Penal CDMX', 'ciudad-de-mexico-codigo-penal-cdmx.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Chiapas', 'Codigo civil Chiapas', 'chiapas-codigo-civil-chiapas.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Chiapas', 'Codigo penal Chiapas', 'chiapas-codigo-penal-chiapas.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Chihuahua', 'Codigo civil Chihuahua', 'chihuahua-codigo-civil-chihuahua.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Chihuahua', 'Codigo penal Chihuahua', 'chihuahua-codigo-penal-chihuahua.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Coahuila', 'Codigo civil Coahuila', 'coahuila-codigo-civil-coahuila.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Coahuila', 'Codigo penal Coahuila', 'coahuila-codigo-penal-coahuila.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Colima', 'Codigo civil Colima', 'colima-codigo-civil-colima.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Colima', 'Codigo penal Colima', 'colima-codigo-penal-colima.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Durango', 'Codigo civil Durango', 'durango-codigo-civil-durango.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Durango', 'Codigo penal Durango', 'durango-codigo-penal-durango.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Estado de México', 'Codigo civil Estado de Mexico', 'estado-de-mexico-codigo-civil-estado-de-mexico.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Estado de México', 'Codigo penal Estado de Mexico', 'estado-de-mexico-codigo-penal-estado-de-mexico.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Guanajuato', 'Codigo Civil Guanajuato', 'guanajuato-codigo-civil-guanajuato.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Guanajuato', 'Codigo penal Guanajuato', 'guanajuato-codigo-penal-guanajuato.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Guerrero', 'Codigo civil Guerrero', 'guerrero-codigo-civil-guerrero.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Guerrero', 'Codigo penal Guerrero', 'guerrero-codigo-penal-guerrero.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Hidalgo', 'Codigo civil Hidalgo', 'hidalgo-codigo-civil-hidalgo.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Hidalgo', 'Codigo penal Hidalgo', 'hidalgo-codigo-penal-hidalgo.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Jalisco', 'Codigo civil Jalisco', 'jalisco-codigo-civil-jalisco.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Jalisco', 'Codigo penal Jalisco', 'jalisco-codigo-penal-jalisco.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Michoacán', 'Codigo civil Michoacan', 'michoacan-codigo-civil-michoacan.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Michoacán', 'Codigo penal Michoacan', 'michoacan-codigo-penal-michoacan.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Morelos', 'Codigo civil Morelos', 'morelos-codigo-civil-morelos.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Morelos', 'Codigo penal Morelos', 'morelos-codigo-penal-morelos.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Nayarit', 'Codigo civil Nayarit', 'nayarit-codigo-civil-nayarit.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Nayarit', 'Codigo penal Nayarit', 'nayarit-codigo-penal-nayarit.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Nuevo León', 'Codigo civil Nuevo Leon', 'nuevo-leon-codigo-civil-nuevo-leon.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Nuevo León', 'Codigo penal Nuevo Leon', 'nuevo-leon-codigo-penal-nuevo-leon.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Oaxaca', 'Codigo civil Oaxaca', 'oaxaca-codigo-civil-oaxaca.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Oaxaca', 'Codigo penal Oaxaca', 'oaxaca-codigo-penal-oaxaca.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Puebla', 'Codigo civil Puebla', 'puebla-codigo-civil-puebla.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Puebla', 'Codigo penal Puebla', 'puebla-codigo-penal-puebla.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Querétaro', 'Codigo civil Queretaro', 'queretaro-codigo-civil-queretaro.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Querétaro', 'Codigo penal Queretaro', 'queretaro-codigo-penal-queretaro.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Quintana Roo', 'Codigo civil Quintana Roo', 'quintana-roo-codigo-civil-quintana-roo.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Quintana Roo', 'Codigo penal Quintana Roo', 'quintana-roo-codigo-penal-quintana-roo.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('San Luis Potosí', 'Codigo civil San Luis Potosi', 'san-luis-potosi-codigo-civil-san-luis-potosi.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('San Luis Potosí', 'Codigo penal San Luis Potosi', 'san-luis-potosi-codigo-penal-san-luis-potosi.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Sinaloa', 'Codigo civil Sinaloa', 'sinaloa-codigo-civil-sinaloa.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Sinaloa', 'Codigo penal Sinaloa', 'sinaloa-codigo-penal-sinaloa.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Sonora', 'Codigo civil Sonora', 'sonora-codigo-civil-sonora.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Sonora', 'Codigo penal Sonora', 'sonora-codigo-penal-sonora.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Tabasco', 'Codigo civil Tabasco', 'tabasco-codigo-civil-tabasco.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Tabasco', 'Codigo penal Tabasco', 'tabasco-codigo-penal-tabasco.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Tamaulipas', 'Codigo civil Tamaulipas', 'tamaulipas-codigo-civil-tamaulipas.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Tamaulipas', 'Codigo penal Tamaulipas', 'tamaulipas-codigo-penal-tamaulipas.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Tlaxcala', 'Codigo civil Tlaxcala', 'tlaxcala-codigo-civil-tlaxcala.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Tlaxcala', 'Codigo penal Tlaxcala', 'tlaxcala-codigo-penal-tlaxcala.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Veracruz', 'Codigo civil Veracruz', 'veracruz-codigo-civil-veracruz.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Veracruz', 'Codigo penal Veracruz', 'veracruz-codigo-penal-veracruz.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Yucatán', 'Codigo civil Yucatan', 'yucatan-codigo-civil-yucatan.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Yucatán', 'Codigo penal Yucatan', 'yucatan-codigo-penal-yucatan.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Zacatecas', 'Codigo civil Zacatecas', 'zacatecas-codigo-civil-zacatecas.pdf', 1);
INSERT INTO documentos_estado (estado, titulo, archivo, publicado) VALUES ('Zacatecas', 'Codigo penal Zacatecas', 'zacatecas-codigo-penal-zacatecas.pdf', 1);
