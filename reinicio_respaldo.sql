CREATE DATABASE  IF NOT EXISTS `reinicio` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `reinicio`;
-- MySQL dump 10.13  Distrib 8.0.36, for Win64 (x86_64)
--
-- Host: localhost    Database: reinicio
-- ------------------------------------------------------
-- Server version	8.0.36

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `slug` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `orden` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES (1,'juridico','Jurídico',1),(2,'cuerpo','Cuerpo',2),(3,'mente','Mente',3),(4,'finanzas','Finanzas',4),(5,'proyecto-de-vida','Proyecto de vida',5),(6,'yo','Yo',6);
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `documentos_estado`
--

DROP TABLE IF EXISTS `documentos_estado`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `documentos_estado` (
  `id` int NOT NULL AUTO_INCREMENT,
  `estado` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `titulo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `archivo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `publicado` tinyint(1) NOT NULL DEFAULT '1',
  `actualizado_en` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=65 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `documentos_estado`
--

LOCK TABLES `documentos_estado` WRITE;
/*!40000 ALTER TABLE `documentos_estado` DISABLE KEYS */;
INSERT INTO `documentos_estado` VALUES (1,'Aguascalientes','Codigo civil AGS','aguascalientes-codigo-civil-ags.pdf',1,'2026-12-10 19:54:21'),(2,'Aguascalientes','Codigo penal AGS','aguascalientes-codigo-penal-ags.pdf',1,'2026-12-10 19:54:21'),(3,'Baja California','Codigo Civil Baja California','baja-california-codigo-civil-baja-california.pdf',1,'2026-12-10 19:54:21'),(4,'Baja California','Codigo Penal Baja California','baja-california-codigo-penal-baja-california.pdf',1,'2026-12-10 19:54:21'),(5,'Baja California Sur','Código Civil Baja California Sur','baja-california-sur-codigo-civil-baja-california-sur.pdf',1,'2026-12-10 19:54:21'),(6,'Baja California Sur','Código Penal Baja California Sur','baja-california-sur-codigo-penal-baja-california-sur.pdf',1,'2026-12-10 19:54:21'),(7,'Campeche','Codigo Civil Campeche','campeche-codigo-civil-campeche.pdf',1,'2026-12-10 19:54:21'),(8,'Campeche','Codigo Penal Campeche','campeche-codigo-penal-campeche.pdf',1,'2026-12-10 19:54:21'),(9,'Ciudad de México','Codigo Civil CDMX','ciudad-de-mexico-codigo-civil-cdmx.pdf',1,'2026-12-10 19:54:21'),(10,'Ciudad de México','Codigo Penal CDMX','ciudad-de-mexico-codigo-penal-cdmx.pdf',1,'2026-12-10 19:54:21'),(11,'Chiapas','Codigo civil Chiapas','chiapas-codigo-civil-chiapas.pdf',1,'2026-12-10 19:54:21'),(12,'Chiapas','Codigo penal Chiapas','chiapas-codigo-penal-chiapas.pdf',1,'2026-12-10 19:54:21'),(13,'Chihuahua','Codigo civil Chihuahua','chihuahua-codigo-civil-chihuahua.pdf',1,'2026-12-10 19:54:21'),(14,'Chihuahua','Codigo penal Chihuahua','chihuahua-codigo-penal-chihuahua.pdf',1,'2026-12-10 19:54:21'),(15,'Coahuila','Codigo civil Coahuila','coahuila-codigo-civil-coahuila.pdf',1,'2026-12-10 19:54:21'),(16,'Coahuila','Codigo penal Coahuila','coahuila-codigo-penal-coahuila.pdf',1,'2026-12-10 19:54:21'),(17,'Colima','Codigo civil Colima','colima-codigo-civil-colima.pdf',1,'2026-12-10 19:54:21'),(18,'Colima','Codigo penal Colima','colima-codigo-penal-colima.pdf',1,'2026-12-10 19:54:21'),(19,'Durango','Codigo civil Durango','durango-codigo-civil-durango.pdf',1,'2026-12-10 19:54:21'),(20,'Durango','Codigo penal Durango','durango-codigo-penal-durango.pdf',1,'2026-12-10 19:54:21'),(21,'Estado de México','Codigo civil Estado de Mexico','estado-de-mexico-codigo-civil-estado-de-mexico.pdf',1,'2026-12-10 19:54:21'),(22,'Estado de México','Codigo penal Estado de Mexico','estado-de-mexico-codigo-penal-estado-de-mexico.pdf',1,'2026-12-10 19:54:21'),(23,'Guanajuato','Codigo Civil Guanajuato','guanajuato-codigo-civil-guanajuato.pdf',1,'2026-12-10 19:54:21'),(24,'Guanajuato','Codigo penal Guanajuato','guanajuato-codigo-penal-guanajuato.pdf',1,'2026-12-10 19:54:21'),(25,'Guerrero','Codigo civil Guerrero','guerrero-codigo-civil-guerrero.pdf',1,'2026-12-10 19:54:21'),(26,'Guerrero','Codigo penal Guerrero','guerrero-codigo-penal-guerrero.pdf',1,'2026-12-10 19:54:21'),(27,'Hidalgo','Codigo civil Hidalgo','hidalgo-codigo-civil-hidalgo.pdf',1,'2026-12-10 19:54:21'),(28,'Hidalgo','Codigo penal Hidalgo','hidalgo-codigo-penal-hidalgo.pdf',1,'2026-12-10 19:54:21'),(29,'Jalisco','Codigo civil Jalisco','jalisco-codigo-civil-jalisco.pdf',1,'2026-12-10 19:54:21'),(30,'Jalisco','Codigo penal Jalisco','jalisco-codigo-penal-jalisco.pdf',1,'2026-12-10 19:54:21'),(31,'Michoacán','Codigo civil Michoacan','michoacan-codigo-civil-michoacan.pdf',1,'2026-12-10 19:54:21'),(32,'Michoacán','Codigo penal Michoacan','michoacan-codigo-penal-michoacan.pdf',1,'2026-12-10 19:54:21'),(33,'Morelos','Codigo civil Morelos','morelos-codigo-civil-morelos.pdf',1,'2026-12-10 19:54:21'),(34,'Morelos','Codigo penal Morelos','morelos-codigo-penal-morelos.pdf',1,'2026-12-10 19:54:21'),(35,'Nayarit','Codigo civil Nayarit','nayarit-codigo-civil-nayarit.pdf',1,'2026-12-10 19:54:21'),(36,'Nayarit','Codigo penal Nayarit','nayarit-codigo-penal-nayarit.pdf',1,'2026-12-10 19:54:21'),(37,'Nuevo León','Codigo civil Nuevo Leon','nuevo-leon-codigo-civil-nuevo-leon.pdf',1,'2026-12-10 19:54:21'),(38,'Nuevo León','Codigo penal Nuevo Leon','nuevo-leon-codigo-penal-nuevo-leon.pdf',1,'2026-12-10 19:54:21'),(39,'Oaxaca','Codigo civil Oaxaca','oaxaca-codigo-civil-oaxaca.pdf',1,'2026-12-10 19:54:21'),(40,'Oaxaca','Codigo penal Oaxaca','oaxaca-codigo-penal-oaxaca.pdf',1,'2026-12-10 19:54:21'),(41,'Puebla','Codigo civil Puebla','puebla-codigo-civil-puebla.pdf',1,'2026-12-10 19:54:21'),(42,'Puebla','Codigo penal Puebla','puebla-codigo-penal-puebla.pdf',1,'2026-12-10 19:54:21'),(43,'Querétaro','Codigo civil Queretaro','queretaro-codigo-civil-queretaro.pdf',1,'2026-12-10 19:54:21'),(44,'Querétaro','Codigo penal Queretaro','queretaro-codigo-penal-queretaro.pdf',1,'2026-12-10 19:54:21'),(45,'Quintana Roo','Codigo civil Quintana Roo','quintana-roo-codigo-civil-quintana-roo.pdf',1,'2026-12-10 19:54:21'),(46,'Quintana Roo','Codigo penal Quintana Roo','quintana-roo-codigo-penal-quintana-roo.pdf',1,'2026-12-10 19:54:21'),(47,'San Luis Potosí','Codigo civil San Luis Potosi','san-luis-potosi-codigo-civil-san-luis-potosi.pdf',1,'2026-12-10 19:54:21'),(48,'San Luis Potosí','Codigo penal San Luis Potosi','san-luis-potosi-codigo-penal-san-luis-potosi.pdf',1,'2026-12-10 19:54:21'),(49,'Sinaloa','Codigo civil Sinaloa','sinaloa-codigo-civil-sinaloa.pdf',1,'2026-12-10 19:54:21'),(50,'Sinaloa','Codigo penal Sinaloa','sinaloa-codigo-penal-sinaloa.pdf',1,'2026-12-10 19:54:21'),(51,'Sonora','Codigo civil Sonora','sonora-codigo-civil-sonora.pdf',1,'2026-12-10 19:54:21'),(52,'Sonora','Codigo penal Sonora','sonora-codigo-penal-sonora.pdf',1,'2026-12-10 19:54:21'),(53,'Tabasco','Codigo civil Tabasco','tabasco-codigo-civil-tabasco.pdf',1,'2026-12-10 19:54:21'),(54,'Tabasco','Codigo penal Tabasco','tabasco-codigo-penal-tabasco.pdf',1,'2026-12-10 19:54:21'),(55,'Tamaulipas','Codigo civil Tamaulipas','tamaulipas-codigo-civil-tamaulipas.pdf',1,'2026-12-10 19:54:21'),(56,'Tamaulipas','Codigo penal Tamaulipas','tamaulipas-codigo-penal-tamaulipas.pdf',1,'2026-12-10 19:54:21'),(57,'Tlaxcala','Codigo civil Tlaxcala','tlaxcala-codigo-civil-tlaxcala.pdf',1,'2026-12-10 19:54:21'),(58,'Tlaxcala','Codigo penal Tlaxcala','tlaxcala-codigo-penal-tlaxcala.pdf',1,'2026-12-10 19:54:21'),(59,'Veracruz','Codigo civil Veracruz','veracruz-codigo-civil-veracruz.pdf',1,'2026-12-10 19:54:21'),(60,'Veracruz','Codigo penal Veracruz','veracruz-codigo-penal-veracruz.pdf',1,'2026-12-10 19:54:21'),(61,'Yucatán','Codigo civil Yucatan','yucatan-codigo-civil-yucatan.pdf',1,'2026-12-10 19:54:21'),(62,'Yucatán','Codigo penal Yucatan','yucatan-codigo-penal-yucatan.pdf',1,'2026-12-10 19:54:21'),(63,'Zacatecas','Codigo civil Zacatecas','zacatecas-codigo-civil-zacatecas.pdf',1,'2026-12-10 19:54:21'),(64,'Zacatecas','Codigo penal Zacatecas','zacatecas-codigo-penal-zacatecas.pdf',1,'2026-12-10 19:54:21');
/*!40000 ALTER TABLE `documentos_estado` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `planes`
--

DROP TABLE IF EXISTS `planes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `planes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `clave` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nombre` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nivel` tinyint NOT NULL,
  `precio_mensual` decimal(10,2) NOT NULL,
  `precio_anual` decimal(10,2) NOT NULL,
  `beneficios` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `max_modulos` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `clave` (`clave`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `planes`
--

LOCK TABLES `planes` WRITE;
/*!40000 ALTER TABLE `planes` DISABLE KEYS */;
INSERT INTO `planes` VALUES (1,'estandar','Plan estándar',1,50.00,500.00,'Cursos del plan estándar\nCalidad HD\n1 dispositivo a la vez',NULL),(2,'plus','Plan plus',2,100.00,1000.00,'Todo lo del estándar\nCursos del plan plus\nDescargas sin conexión\n2 dispositivos a la vez',NULL),(3,'premium','Plan premium',3,200.00,2000.00,'Todos los cursos\nMaterial descargable\nConstancia al terminar\n4 dispositivos a la vez',NULL);
/*!40000 ALTER TABLE `planes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `texto_plano`
--

DROP TABLE IF EXISTS `texto_plano`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `texto_plano` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `categoria_id` int unsigned NOT NULL,
  `plan_id` int unsigned NOT NULL,
  `titulo` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `contenido` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `orden` int NOT NULL DEFAULT '0',
  `publicado` tinyint(1) NOT NULL DEFAULT '1',
  `creado_en` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `actualizado_en` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `estado` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_texto_plano_categoria` (`categoria_id`),
  KEY `idx_texto_plano_plan` (`plan_id`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `texto_plano`
--

LOCK TABLES `texto_plano` WRITE;
/*!40000 ALTER TABLE `texto_plano` DISABLE KEYS */;
INSERT INTO `texto_plano` VALUES (1,6,1,'Toma el control de tu destino','{\"descripcion\":\"El progreso real no llega por casualidad, sino por decisiones firmes y constancia diaria.\",\"imagenUrl\":\"/uploads/documentacion/1796948570366-9a28ad0cdfce.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:22:50','2026-12-10 18:24:41',NULL),(2,6,1,'Lo que somos frente a lo que aparentamos','{\"descripcion\":\"Lo que proyectas afuera no siempre coincide con quién eres por dentro.\",\"imagenUrl\":\"/uploads/documentacion/1796949048805-de047499988f.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:30:48','2026-12-10 18:30:48',NULL),(3,6,1,'La edad de quien amas','{\"descripcion\":\"El vínculo afectivo marca el ritmo y la energía del hombre en la relación.\",\"imagenUrl\":\"/uploads/documentacion/1796949122098-8c8f7541eaf7.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:32:02','2026-12-10 18:32:02',NULL),(4,6,1,'Sé tu propio respaldo','{\"descripcion\":\"Deja de buscar aprobación ajena cuando confías en tu propio valor.\",\"imagenUrl\":\"/uploads/documentacion/1796949157471-074ea228b376.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:32:37','2026-12-10 18:32:37',NULL),(5,6,1,'Sostén lo que buscas atraer','{\"descripcion\":\"Crece primero hasta tener la estructura para conservar lo que deseas.\",\"imagenUrl\":\"/uploads/documentacion/1796949193928-fc873eff2408.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:33:13','2026-12-10 18:33:13',NULL),(6,6,1,'Nadie es indispensable','{\"descripcion\":\"Todos aportan algo, pero ningún lugar depende de una sola persona.\",\"imagenUrl\":\"/uploads/documentacion/1796949227563-1406db353810.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:33:47','2026-12-10 18:33:47',NULL),(7,6,1,'Certeza sin presumir','{\"descripcion\":\"Quien conoce su valor no necesita demostrarlo ante nadie.\",\"imagenUrl\":\"/uploads/documentacion/1796949261698-b7353d60b244.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:34:21','2026-12-10 18:34:21',NULL),(8,6,1,'Las rachas son temporales','{\"descripcion\":\"Ni los buenos momentos ni las caídas duran para siempre.\",\"imagenUrl\":\"/uploads/documentacion/1796949305245-dc2b2238f0f1.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:35:05','2026-12-10 18:35:05',NULL),(9,6,1,'Compromiso de dos partes','{\"descripcion\":\"Los resultados reales llegan cuando ambos ponen voluntad y acción.\",\"imagenUrl\":\"/uploads/documentacion/1796949408840-88ded4552831.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:36:48','2026-12-10 18:36:48',NULL),(10,6,1,'Haz las paces contigo','{\"descripcion\":\"Evita pelearte contigo mismo cuando más necesitas claridad y firmeza.\",\"imagenUrl\":\"/uploads/documentacion/1796949441508-d662e0cf6257.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:37:21','2026-12-10 18:37:21',NULL),(11,6,1,'Atrévete más, el tiempo corre','{\"descripcion\":\"No dejes pasar tus ganas de actuar por miedo o duda.\",\"imagenUrl\":\"/uploads/documentacion/1796949478944-6ef9a7e1e222.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:37:58','2026-12-10 18:37:58',NULL),(12,6,1,'Tu atención define el poder','{\"descripcion\":\"Lo que deja de recibir tu enfoque pierde peso sobre ti.\",\"imagenUrl\":\"/uploads/documentacion/1796949514635-ddf396b52ee5.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:38:34','2026-12-10 18:38:34',NULL),(13,6,1,'Amar implica exponerse','{\"descripcion\":\"El riesgo emocional existe con o sin pareja; no te cierres por miedo.\",\"imagenUrl\":\"/uploads/documentacion/1796949542886-bccfa216b613.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:39:02','2026-12-10 18:39:02',NULL),(14,6,1,'Cuida lo que dejas entrar','{\"descripcion\":\"Elige con criterio a las personas y hábitos que forman parte de tu vida.\",\"imagenUrl\":\"/uploads/documentacion/1796949570164-6aeebda55a5e.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:39:30','2026-12-10 18:39:30',NULL),(15,6,1,'Traza tu propio camino','{\"descripcion\":\"Se requiere valor para avanzar por una ruta distinta a la del resto.\",\"imagenUrl\":\"/uploads/documentacion/1796949598632-ce94e44c2556.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:39:58','2026-12-10 18:39:58',NULL),(16,6,1,'No conformarte con menos','{\"descripcion\":\"Prefiere empezar de nuevo antes que aceptar una vida por debajo de tus metas.\",\"imagenUrl\":\"/uploads/documentacion/1796949628851-042cf020a81d.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:40:28','2026-12-10 18:40:28',NULL),(17,6,1,'Mira hacia adelante','{\"descripcion\":\"Mantén los ojos en el camino que viene y avanza sin quedarte atrapado atrás.\",\"imagenUrl\":\"/uploads/documentacion/1796949667230-ccd8cd27dd5e.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:41:07','2026-12-10 18:41:07',NULL),(18,3,1,'Vivir el presente con consciencia','{\"descripcion\":\"Conecta con el momento actual y deja de perder el instante que ocurre frente a ti.\",\"imagenUrl\":\"/uploads/documentacion/1796949783012-531898a7f48b.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:43:03','2026-12-10 18:43:03',NULL),(19,3,1,'Sal del piloto automático','{\"descripcion\":\"Deja de avanzar por inercia en tu día y pon atención plena a lo que haces.\",\"imagenUrl\":\"/uploads/documentacion/1796949866519-bb14f21e99c4.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:44:26','2026-12-10 18:44:26',NULL),(20,3,1,'Deja de aplazar tu vida al mañana','{\"descripcion\":\"Anticiparte al futuro te impide disfrutar el trayecto, tu hogar y el momento actual.\",\"imagenUrl\":\"/uploads/documentacion/1796949900332-34328dceed02.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:45:00','2026-12-10 18:45:00',NULL),(21,3,1,'Lecciones de presencia de los perros','{\"descripcion\":\"Observa cómo habitan cada instante sin prisa ni carga mental innecesaria.\",\"imagenUrl\":\"/uploads/documentacion/1796949921323-0a6de78c481f.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:45:21','2026-12-10 18:45:21',NULL),(22,3,1,'Estabilidad y alegría en lo cotidiano','{\"descripcion\":\"Lo que llamas rutina puede ser constancia, calma y presencia real en tu día.\",\"imagenUrl\":\"/uploads/documentacion/1796949953815-88d0f538fc8c.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:45:53','2026-12-10 18:45:53',NULL),(23,3,1,'Deseo o miedo en tu mente','{\"descripcion\":\"Revisa si tus pensamientos se enfocan en lo que buscas lograr o en lo que temes.\",\"imagenUrl\":\"/uploads/documentacion/1796949982261-23dd5734f2d5.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:46:22','2026-12-10 18:46:22',NULL),(24,3,1,'Principios para estar presente','{\"descripcion\":\"Actúa con afecto real, valora lo que ya tienes y reduce la exigencia destructiva.\",\"imagenUrl\":\"/uploads/documentacion/1796950009139-53b7ba1da85b.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:46:49','2026-12-10 18:46:49',NULL),(25,3,1,'Actúa en el único momento real','{\"descripcion\":\"El pasado ya pasó y el futuro es incierto; tu punto de acción es hoy.\",\"imagenUrl\":\"/uploads/documentacion/1796950076459-d40caae108ed.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:47:56','2026-12-10 18:47:56',NULL),(26,3,1,'Guerra mental: control y enfoque','{\"descripcion\":\"Doce reglas prácticas para dominar impulsos, soltar distracciones y decidir con firmeza.\",\"imagenUrl\":\"/uploads/documentacion/1796950154117-24eee8588f0b.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:49:14','2026-12-10 18:49:14',NULL),(27,1,1,'Fideicomiso revocable y patrimonio familiar','{\"descripcion\":\"Dos vías legales para administrar tus bienes, blindar el patrimonio familiar y cuidar a tus herederos.\",\"imagenUrl\":\"/uploads/documentacion/1796950278246-48f98cb7cbc1.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:51:18','2026-12-10 18:51:18',NULL),(28,4,1,'Reglas clave para vender mejor','{\"descripcion\":\"Apela a la emoción y al deseo, demuestra valor real y habla directo a tu cliente ideal.\",\"imagenUrl\":\"/uploads/documentacion/1796950341234-0dd1260b1d6d.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:52:21','2026-12-10 18:52:21',NULL),(29,4,1,'El color del éxito en tu marca','{\"descripcion\":\"Cada tono provoca una reacción distinta antes de leer el mensaje y define cómo se percibe tu oferta.\",\"imagenUrl\":\"/uploads/documentacion/1796950396199-e6198a2d4269.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:53:16','2026-12-10 18:53:16',NULL),(30,6,1,'Fases del ciclo menstrual y apoyo en pareja','{\"descripcion\":\"Cambios hormonales, energía y cómo acompañar mejor en cada etapa del ciclo.\",\"imagenUrl\":\"/uploads/documentacion/1796950442230-ca1003d88ef9.jpg\",\"pdfUrl\":null}',1,1,'2026-12-10 18:54:02','2026-12-10 18:54:02',NULL),(31,1,1,'Código Civil del Estado de Guanajuato','{\"descripcion\":\"Normativa civil estatal sobre personas, familia, bienes, contratos y obligaciones en Guanajuato.\",\"imagenUrl\":null,\"pdfUrl\":\"/uploads/documentacion/1796950771287-b86d4b450be9.pdf\"}',1,1,'2026-12-10 18:59:31','2026-12-10 18:59:31',NULL);
/*!40000 ALTER TABLE `texto_plano` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios_suscripciones`
--

DROP TABLE IF EXISTS `usuarios_suscripciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios_suscripciones` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `edad` tinyint unsigned DEFAULT NULL,
  `ciudad` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `correo` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `whatsapp` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `motivo` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `canal_origen` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ocupacion` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `plan_id` int DEFAULT NULL,
  `frecuencia` enum('mensual','anual') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'mensual',
  `monto` decimal(10,2) NOT NULL DEFAULT '0.00',
  `estado` enum('pendiente','activa','cancelada','vencida') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `creado_en` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `actualizado_en` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_usuarios_suscripciones_correo` (`correo`),
  KEY `idx_usuarios_suscripciones_plan` (`plan_id`),
  CONSTRAINT `fk_usuarios_suscripciones_plan` FOREIGN KEY (`plan_id`) REFERENCES `planes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios_suscripciones`
--

LOCK TABLES `usuarios_suscripciones` WRITE;
/*!40000 ALTER TABLE `usuarios_suscripciones` DISABLE KEYS */;
INSERT INTO `usuarios_suscripciones` VALUES (1,'Naomi Aranzazu Esquivel Terán',21,'Leon','naomiteran884@gmail.com','$2b$10$WPugY2Nu/V3OdEjfh8D3k.GeRxDe7Eo1BTxEC2H6tvBqvRIY5.TK.','+524792220836','Estoy pensando en terminar con mi pareja actual','Instagram',NULL,2,'mensual',100.00,'activa','2026-12-10 17:36:43','2026-12-10 17:36:43'),(2,'Alexis Equivel',21,'Leon','alexis.teran108@gmail.com','$2b$10$tf3fWuXeVJTE.awAJs62euK63xJmRbtOQyrE2Lrf5YW7rbICBfDuS','4776721668','Me terminó mi pareja actual','Facebook',NULL,3,'mensual',200.00,'activa','2026-12-10 20:04:05','2026-12-10 20:04:05'),(4,'Edgar Yair',24,'Leon','yair.teran47@gmail.com','$2b$10$S2aPHB0yBszchLByH5S3W.3lI9/gKQL2JpF1OCLHliwt37nu9XiYa','4771794963','Estoy pensando en terminar con mi pareja actual','YouTube','Tengo negocio propio',1,'mensual',50.00,'activa','2026-12-11 00:04:54','2026-12-11 00:04:54');
/*!40000 ALTER TABLE `usuarios_suscripciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `videos`
--

DROP TABLE IF EXISTS `videos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `videos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `titulo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `categoria_id` int NOT NULL,
  `plan_id` int NOT NULL,
  `archivo` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `miniatura` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duracion_seg` int NOT NULL DEFAULT '0',
  `publicado` tinyint(1) NOT NULL DEFAULT '0',
  `publicado_en` datetime DEFAULT NULL,
  `creado_en` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `actualizado_en` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `subcategoria` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `destacado` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `fk_videos_categoria` (`categoria_id`),
  KEY `fk_videos_plan` (`plan_id`),
  KEY `idx_videos_publicado` (`publicado`,`publicado_en`),
  CONSTRAINT `fk_videos_categoria` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`),
  CONSTRAINT `fk_videos_plan` FOREIGN KEY (`plan_id`) REFERENCES `planes` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `videos`
--

LOCK TABLES `videos` WRITE;
/*!40000 ALTER TABLE `videos` DISABLE KEYS */;
INSERT INTO `videos` VALUES (1,'Protege tus bienes y legado tras una separación','Claves para actualizar testamentos y beneficiarios, separar finanzas, cuidar activos digitales y evitar decisiones impulsivas.',1,1,'1796953199751-89f3cc2642a2.mp4','1796953200971-debe915c7f33.jpg',149,1,'2026-12-10 19:40:00','2026-12-10 19:40:00','2026-12-10 19:40:00','Proteger tus bienes y legado a tus hijos',0),(2,'Patrimonio familiar y fideicomiso revocable','Cómo proteger casa, muebles, auto y tierra con patrimonio familiar y administrar tu legado con fideicomiso revocable.',1,1,'1796960004989-f8d5568c5c08.mp4','1796960007584-ca5eb9e6e4f9.jpg',170,1,'2026-12-10 21:33:27','2026-12-10 21:33:27','2026-12-10 21:33:27','Proteger tus bienes y legado a tus hijos',0),(3,'Salud física y hábitos clave después de los 30–40 años','Fuerza, cardio, sueño, proteína, chequeos y testosterona natural: las prioridades de mayor impacto para tu salud.',2,1,'1796960121417-39cb059d872f.mp4','1796960123618-61b0a735427b.jpg',158,1,'2026-12-10 21:35:23','2026-12-10 21:35:23','2026-12-10 21:35:23','Salud física',0),(4,'Sexualidad sana después de una separación','Claves para reconstruir la confianza, cuidar la salud física y sexual, comunicarse con honestidad y evitar comparaciones.',2,1,'1796960224651-ac70856bfe37.mp4','1796960226870-54898f6a9790.jpg',192,1,'2026-12-10 21:37:06','2026-12-10 21:37:06','2026-12-10 21:37:06','Sexualidad',0),(5,'Salud mental tras una separación','Estrategias para atravesar el duelo, evitar el aislamiento, cuidar tu autoestima, proteger la relación con tus hijos y detectar señales de alerta.',3,1,'1796960324727-a96eeac85abe.mp4','1796960327184-ef5cba3099a1.jpg',169,1,'2026-12-10 21:38:47','2026-12-10 21:38:47','2026-12-10 21:38:47','Salud mental',0),(6,'Mindfulness y presencia en el presente','Deja el piloto automático, revisa tus pensamientos y vive el ahora con más calma y gratitud.',3,1,'1796960382898-98c56ce734f9.mp4','1796960384447-83fdfa697949.jpg',137,1,'2026-12-10 21:39:44','2026-12-10 21:39:44','2026-12-10 21:39:44','Mindfulness',0),(7,'Guerra mental: disciplina y autocontrol','Veinte reglas para dominar impulsos, dejar excusas y mantenerte fiel a tu rumbo y principios.',3,1,'1796960448729-7a62b02fec68.mp4','1796960451249-746a58c51a2b.jpg',211,1,'2026-12-10 21:40:51','2026-12-10 21:40:51','2026-12-10 21:40:51','Guerra mental',0),(8,'Pensamiento estoico: calma y control emocional','Diez reglas estoicas para enfocarte en lo que controlas, aceptar lo que ocurre y actuar con templanza y propósito.',3,1,'1796960508657-9dd14a9dfc1e.mp4','1796960510136-f29ae5c5d7c3.jpg',129,1,'2026-12-10 21:41:50','2026-12-10 21:41:50','2026-12-10 21:41:50','Pensamiento estoico',0),(9,'Paradojas de la mente y el comportamiento','Cinco contrastes psicológicos sobre la felicidad, agradar a todos, el arrepentimiento, los pensamientos reprimidos y el exceso de análisis.',3,1,'1796960683542-66d66474398e.mp4','1796960684750-bcaf1c923f7e.jpg',104,1,'2026-12-10 21:44:44','2026-12-10 21:44:44','2026-12-10 21:44:44','5 Paradojas Psicológicas de la Naturaleza Humana',0),(10,'Formas de influir y ver lo que otros no ven','Claves de silencio estratégico, límites, control emocional y perspectiva para no dejar que la mente exagere ni te domine.',3,1,'1796960880289-e473d200b29b.mp4','1796960883296-e06e40a5a5e2.jpg',200,1,'2026-12-10 21:48:03','2026-12-10 21:48:03','2026-12-10 21:48:03','Trucos de psicología',0),(11,'Control financiero y estabilidad tras una separación','Inventario, presupuesto, fondo de emergencia, eliminación de deudas caras y prioridades para estabilizar tu economía en los primeros 12 meses.',4,1,'1796961151202-12a94200d29f.mp4','1796961154518-e8cdb1a8cf73.jpg',209,1,'2026-12-10 21:52:34','2026-12-10 21:52:34','2026-12-10 21:52:34','Consejos para tu economía',0),(12,'Nueve reglas psicológicas para vender y crecer','Emoción y lógica, transformación, deseo, demanda real, prueba social, especificidad y enfoque en cómo y a quién vender.',4,1,'1796961208984-54319e594751.mp4','1796961210814-6b43d7b54cdd.jpg',148,1,'2026-12-10 21:53:30','2026-12-10 21:53:30','2026-12-10 21:53:30','¿Estancado en ingresos, negocios o ideas para crecer?',0),(13,'Psicología del color en tu marca y negocio','Cómo cada color influye en la emoción, urgencia, confianza y percepción de valor antes de leer el mensaje.',4,1,'1796961266746-7532decc3509.mp4','1796961269166-0105c1209e97.jpg',200,1,'2026-12-10 21:54:29','2026-12-10 21:54:29','2026-12-10 21:54:29','¿Estancado en ingresos, negocios o ideas para crecer?',0),(14,'Modelos mentales para decidir y crecer','Inversión, círculo de competencia, incentivos, interés compuesto, margen de seguridad y costo de oportunidad para tomar mejores decisiones.',4,1,'1796961387716-b7a42a670bf9.mp4','1796961389540-ff2b41532811.jpg',152,1,'2026-12-10 21:56:29','2026-12-10 21:56:29','2026-12-10 21:56:29','¿Estancado en ingresos, negocios o ideas para crecer?',0),(15,'Consideraciones antes de iniciar una nueva pareja','Cierra el duelo, evita relaciones de rescate, ordena finanzas e hijos, define qué buscas y evalúa tu compatibilidad.',5,1,'1796961617203-9b92df736ddd.mp4','1796961618897-1926aad35d07.jpg',155,1,'2026-12-10 22:00:18','2026-12-10 22:00:18','2026-12-10 22:00:18','Nueva pareja consideraciones',0),(16,'Claves antes de elegir nueva pareja','Elige paz sobre ego, no te anules por validación, sana heridas, detecta señales de alerta y sube tus estándares.',5,1,'1796961697234-dd668018e618.mp4','1796961698269-d46a5311315b.jpg',97,1,'2026-12-10 22:01:38','2026-12-10 22:01:38','2026-12-10 22:01:38','Nueva pareja consideraciones',0),(17,'Los cuatro acuerdos para tu libertad personal','Sé impecable al hablar, no tomes nada personal, evita suposiciones y da siempre tu máximo esfuerzo.',5,1,'1796961822137-d7214b67ab12.mp4','1796961823290-9a01897e4eb5.jpg',104,1,'2026-12-10 22:03:43','2026-12-10 22:03:43','2026-12-10 22:03:43','Los 4 acuerdos en el amor',0),(18,'Convivencia y vínculo con tus hijos tras separarte','Prioriza su estabilidad emocional, cumple acuerdos, mantén rutinas, evita triangulaciones y pon límites con calma.',5,1,'1796961881972-e0728e5eda62.mp4','1796961883561-3d1524e3c13f.jpg',144,1,'2026-12-10 22:04:43','2026-12-10 22:04:43','2026-12-10 22:04:43','Tus hijos',0),(19,'Cinco momentos para no regañar a tus hijos','Al despertar, antes de la escuela, al llegar de clases, en el llanto y antes de dormir: protege su seguridad emocional en esos instantes.',5,1,'1796961968931-a365e3d1c674.mp4','1796961970004-80a671908763.jpg',80,1,'2026-12-10 22:06:10','2026-12-10 22:06:10','2026-12-10 22:06:10','Tus hijos',0),(20,'Doce cosas que tu hijo aprende de ti','Manejo de emociones, afecto, respeto, disculpas, vulnerabilidad e integridad: lo que transmites con tu ejemplo diario.',5,1,'1796962093473-e6f050fa6eab.mp4','1796962095634-1066d2866c80.jpg',195,1,'2026-12-10 22:08:15','2026-12-10 22:08:15','2026-12-10 22:08:15','Tus hijos',0),(21,'Reconstruir tu vida tras una separación','Procesa el duelo, recupera tu físico y finanzas, fortalece tu red social, define tu propósito y cultiva tu valor real.',6,1,'1796962340448-dd481321d2d2.mp4','1796962342664-ca2f22279fb1.jpg',178,1,'2026-12-10 22:12:22','2026-12-10 22:12:22','2026-12-10 22:12:22','Recuperar tu masculinidad / hombre de alto valor',0),(22,'Ciclo menstrual y comprensión en pareja','Fases menstrual, folicular, ovulación y lútea: cómo ajustar planes, apoyo, intimidad y paciencia en cada etapa.',6,1,'1796962719972-693c9192dc0b.mp4','1796962721508-473efc457310.jpg',145,1,'2026-12-10 22:18:41','2026-12-10 22:18:41','2026-12-10 22:18:41','Aspectos importantes que no debes ignorar',0),(23,'Pequeños detalles y tiempo para ti','Redescubre quién eres, crea rituales diarios, disfruta la soledad, practica la gratitud y reconecta con los placeres simples.',6,1,'1796962817199-2adf4a45da7c.mp4','1796962818560-0df16106d33e.jpg',111,1,'2026-12-10 22:20:18','2026-12-10 22:20:18','2026-12-10 22:20:18','La importancia de los pequeños detalles',0),(24,'Rasgos masculinos frente a respuestas reactivas','Compara cómo actuar bajo presión, en relaciones, con las emociones, con el propósito y con las mujeres desde la calma y el criterio.',6,1,'1796962933991-df36c18fa66d.mp4','1796962935572-071727605f64.jpg',137,1,'2026-12-10 22:22:15','2026-12-10 22:22:15','2026-12-10 22:22:15','Recuperar tu masculinidad / hombre de alto valor',0),(25,'Presencia y autenticidad en la interacción femenina','Habla con naturalidad, pon límites claros, construye presencia real, maneja distancias y elige pareja con criterio.',6,1,'1796963009488-a7598491589a.mp4','1796963011295-48b564712566.jpg',170,1,'2026-12-10 22:23:31','2026-12-10 22:23:31','2026-12-10 22:23:31','Interacción femenina',0),(26,'Espacio físico y presencia corporal','Deja de hacerte pequeño para no molestar y ocupa tu lugar con postura, carácter y presencia real.',6,1,'1796963065719-797c45718e33.mp4','1796963067575-2146dec9cb5f.jpg',129,1,'2026-12-10 22:24:27','2026-12-10 22:24:27','2026-12-10 22:24:27','Recuperar tu masculinidad / hombre de alto valor',0),(27,'Evocar emociones y actitud genuina','Usa marcadores somáticos, ejercicio, naturaleza y logros para generar estados reales en vez de fingirlos.',6,1,'1796963129826-ac3f63cfa8cd.mp4','1796963131738-35daf7016543.jpg',132,1,'2026-12-10 22:25:31','2026-12-10 22:25:31','2026-12-10 22:25:31','Hacks para evocar emociones',0),(28,'Superar la inseguridad y las dudas propias','Actúa pese al miedo, nombra el bloqueo, mantén un propósito, cultiva la soledad elegida y confía en tu avance.',6,1,'1796963204137-d482d103d52f.mp4','1796963205750-b5b69a690f1c.jpg',162,1,'2026-12-10 22:26:45','2026-12-10 22:26:45','2026-12-10 22:26:45','Cuando sientas inseguridad o dudes de ti',0),(29,'Diez claves sobre sexualidad y atracción femenina','Deseo, iniciativa, presencia, rol de amante frente a proveedor y conducción directa en la dinámica con ella.',6,1,'1796963278219-16a781d54d3b.mp4','1796963280451-6c9a8ad6553f.jpg',215,1,'2026-12-10 22:28:00','2026-12-10 22:28:00','2026-12-10 22:28:00','10 aspectos sobre la sexualidad femenina',0),(30,'Entrenamiento a los 40','Entrenamiento, movilidad y constancia física a los 40 para sostener energía, fuerza y bienestar diario.',2,1,'1796964538769-a8872589cfc3.mp4','1796964541100-94e88140348c.jpg',215,1,'2026-12-10 22:49:01','2026-12-10 22:49:01','2026-12-10 22:49:01','Salud física',0);
/*!40000 ALTER TABLE `videos` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-11  0:10:42
