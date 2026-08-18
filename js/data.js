const ESTADOS = {
    perdido:          { color: '#026361', texto: '#fff', icono: 'fa-circle-exclamation', header: '¡AYÚDANOS A ENCONTRARLO!' },
    actualizacion:    { color: '#2C6EB6', texto: '#fff', icono: 'fa-rotate', header: 'ACTUALIZACIÓN' },
    adoptado:         { color: '#702CB7', texto: '#fff', icono: 'fa-heart', header: '¡FELIZMENTE ADOPTADO!' },
    adoptame:         { color: '#AB076B', texto: '#fff', icono: 'fa-paw', header: '¡ADOPCIÓN RESPONSABLE!' },
    evolucion:        { color: '#3C5C1D', texto: '#fff', icono: 'fa-chart-line', header: 'EVOLUCIÓN' },
    fallecido:        { color: '#2B2B2B', texto: '#fff', icono: 'fa-dove', header: 'VOLASTE AL CIELO' },
    hogar_temporal:   { color: '#770286', texto: '#fff', icono: 'fa-house', header: 'BUSCA HOGAR TEMPORAL' },
    medicamento:      { color: '#3A1E02', texto: '#fff', icono: 'fa-pills', header: 'NECESITA MEDICAMENTO' },
    rescatado:        { color: '#dcb62d', texto: '#fff', icono: 'fa-hand-holding-heart', header: '¡RESCATADO!' },
    transporte:       { color: '#8C5C00', texto: '#fff', icono: 'fa-truck', header: 'BUSCA TRANSPORTE' },
    abandonado:       { color: '#004992', texto: '#fff', icono: 'fa-box-open', header: 'FUE ABANDONADO' },
    accidentado:      { color: '#910B0B', texto: '#fff', icono: 'fa-truck-medical', header: 'ACCIDENTADO' },
    atropello:        { color: '#910B0B', texto: '#fff', icono: 'fa-car-side', header: 'ATROPELLADO' },
    herido:           { color: '#910B0B', texto: '#fff', icono: 'fa-bandage', header: 'HERIDO' },
    maltrato_animal:  { color: '#910B0B', texto: '#fff', icono: 'fa-ban', header: 'ALTO AL MALTRATO ANIMAL' },
    mutilacion:       { color: '#910B0B', texto: '#fff', icono: 'fa-bone', header: 'MUTILADO' },
    nodriza:          { color: '#910B0B', texto: '#fff', icono: 'fa-baby-bottle', header: 'BUSCA NODRIZA' },
    rec_economica:    { color: '#910B0B', texto: '#fff', icono: 'fa-hand-holding-dollar', header: 'RECOLECCIÓN ECONÓMICA' },
};

const ESTADOS_CON_TEL_FIJO = ['adoptame', 'adoptado', 'hogar_temporal'];

const TEL_FIJO_BAC = '+34 607 05 69 94';

const ESTADOS_SANITARIOS = {
    perdido: ['Con collar', 'Identificado', 'Esterilizado'],
    adoptame: ['Desparasitado', 'Vacunado', 'Esterilizado'],
    adoptado: ['Desparasitado', 'Vacunado', 'Esterilizado'],
    hogar_temporal: ['Desparasitado', 'Vacunado', 'Esterilizado'],
    rescatado: ['Desparasitado', 'Vacunado', 'Esterilizado'],
    abandonado: ['Desparasitado', 'Vacunado', 'Esterilizado'],
    accidentado: ['Hospitalizado', 'En recuperación', 'Requiere cirugía'],
    atropello: ['Hospitalizado', 'En recuperación', 'Requiere cirugía'],
    herido: ['Hospitalizado', 'En recuperación', 'Requiere cirugía'],
    mutilacion: ['Hospitalizado', 'En recuperación', 'Requiere cirugía'],
    maltrato_animal: ['Hospitalizado', 'En recuperación', 'Requiere cirugía'],
    nodriza: ['Hospitalizado', 'En recuperación', 'Requiere cirugía'],
    rec_economica: ['Hospitalizado', 'En tratamiento', 'Urgente'],
    medicamento: ['Hospitalizado', 'En tratamiento', 'Urgente'],
};

const ESTADOS_CON_FECHA = ['evolucion', 'actualizacion', 'fallecido'];

const HEADER_NOMBRE_MAP = {
    perdido: '¡AYÚDANOS A ENCONTRAR A ',
    adoptame: '¡ADOPCIÓN RESPONSABLE PARA ',
    adoptado: '¡FELIZMENTE ADOPTADO ',
    hogar_temporal: 'BUSCA HOGAR TEMPORAL ',
    rescatado: '¡RESCATADO ',
    abandonado: 'FUE ABANDONADO ',
    accidentado: 'ACCIDENTADO ',
    atropello: 'ATROPELLADO ',
    herido: 'HERIDO ',
    maltrato_animal: 'ALTO AL MALTRATO ANIMAL - ',
    mutilacion: 'MUTILADO ',
    nodriza: 'BUSCA NODRIZA PARA ',
    rec_economica: 'RECOLECCIÓN ECONÓMICA - ',
    medicamento: 'NECESITA MEDICAMENTO - ',
    evolucion: 'EVOLUCIÓN - ',
    transporte: 'BUSCA TRANSPORTE PARA ',
    actualizacion: 'ACTUALIZACIÓN - ',
    fallecido: 'VOLASTE AL CIELO ',
};

const RAZAS_POR_ESPECIE = {
    perro: ['Mixto', 'Pastor Alemán', 'Labrador', 'Golden Retriever', 'Bulldog', 'Caniche', 'Chihuahua', 'Pitbull', 'Boxer', 'Beagle', 'Pastor Belga', 'Husky', 'Dálmata', 'Doberman', 'Rottweiler', 'San Bernardo', 'Yorkshire', 'Schnauzer', 'Shih Tzu', 'Pug', 'Otra'],
    gato: ['Mixto', 'Persa', 'Siamés', 'Maine Coon', 'Bengalí', 'Sphynx', 'Angora', 'Ragdoll', 'Exótico', 'Scottish Fold', 'British Shorthair', 'Abisinio', 'Birmano', 'Otra'],
    ave: ['Mixto', 'Otra'],
    reptil: ['Mixto', 'Otra'],
    pez: ['Mixto', 'Otra'],
    conejo: ['Mixto', 'Otra'],
    hamster: ['Mixto', 'Otra'],
    otro: ['Mixto', 'Otra'],
};

const PROVINCIAS_MUNICIPIOS = {
    'Pinar del Río': ['Consolación del Sur', 'Los Palacios', 'Mantua', 'Minas de Matahambre', 'Pinar del Río', 'San Juan y Martínez', 'San Luis', 'Sandino', 'Viñales'],
    Artemisa: ['Alquízar', 'Artemisa', 'Bauta', 'Caimito', 'Guanajay', 'Güira de Melena', 'Mariel', 'San Antonio de los Baños', 'Bahía Honda', 'Candelaria', 'San Cristóbal'],
    'La Habana': ['Plaza de la Revolución', 'Centro Habana', 'La Habana Vieja', 'Vedado', 'Miramar', 'Playa', 'Marianao', 'La Lisa', 'Diez de Octubre', 'Cerro', 'Boyeros', 'Arroyo Naranjo', 'San Miguel del Padrón', 'Cotorro', 'Guanabacoa', 'Regla', 'Habana del Este', 'Chavez', 'El Cerro'],
    Mayabeque: ['Bejucal', 'Batabanó', 'Güines', 'Jaruco', 'Madruga', 'Melena del Sur', 'Nueva Paz', 'Quivicán', 'San José de las Lajas', 'San Nicolás de Bari', 'Santa Cruz del Norte'],
    Matanzas: ['Calimete', 'Cárdenas', 'Ciénaga de Zapata', 'Colón', 'Jagüey Grande', 'Jovellanos', 'Limonar', 'Los Arabos', 'Martí', 'Matanzas', 'Pedro Betancourt', 'Perico', 'Unión de Reyes'],
    Cienfuegos: ['Abreus', 'Aguada de Pasajeros', 'Cienfuegos', 'Cruces', 'Cumanayagua', 'Lajas', 'Palmira', 'Rodas'],
    'Villa Clara': ['Caibarién', 'Camajuaní', 'Cifuentes', 'Corralillo', 'Encrucijada', 'Manicaragua', 'Placetas', 'Quemado de Güines', 'Ranchuelo', 'Remedios', 'Sagua la Grande', 'Santa Clara', 'Santo Domingo'],
    'Sancti Spíritus': ['Cabaiguán', 'Fomento', 'Jatibonico', 'La Sierpe', 'Sancti Spíritus', 'Taguasco', 'Trinidad', 'Yaguajay'],
    'Ciego de Ávila': ['Baraguá', 'Bolivia', 'Chambas', 'Ciego de Ávila', 'Ciro Redondo', 'Florencia', 'Majagua', 'Morón', 'Primero de Enero', 'Venezuela'],
    Camagüey: ['Camagüey', 'Carlos Manuel de Céspedes', 'Esmeralda', 'Florida', 'Guáimaro', 'Jimaguayú', 'Minas', 'Najasa', 'Nuevitas', 'Santa Cruz del Sur', 'Sibanicú', 'Sierra de Cubitas', 'Vertientes'],
    'Las Tunas': ['Amancio', 'Colombia', 'Jesús Menéndez', 'Jobabo', 'Las Tunas', 'Majibacoa', 'Manatí', 'Puerto Padre'],
    Holguín: ['Antilla', 'Báguanos', 'Banes', 'Cacocum', 'Calixto García', 'Cueto', 'Frank País', 'Gibara', 'Holguín', 'Mayarí', 'Moa', 'Rafael Freyre', 'Sagua de Tánamo', 'Urbano Noris'],
    Granma: ['Bartolomé Masó', 'Bayamo', 'Buey Arriba', 'Campechuela', 'Cauto Cristo', 'Guisa', 'Jiguaní', 'Manzanillo', 'Media Luna', 'Niquero', 'Pilón', 'Río Cauto', 'Yara'],
    'Santiago de Cuba': ['Contramaestre', 'Mella', 'Palma Soriano', 'San Luis', 'Santiago de Cuba', 'Segundo Frente', 'Songo-La Maya', 'Tercer Frente'],
    Guantánamo: ['Baracoa', 'Caimanera', 'El Salvador', 'Guantánamo', 'Imías', 'Maisí', 'Manuel Tames', 'Niceto Pérez', 'San Antonio del Sur', 'Yateras'],
};

const ESPECIE_TEXTO = {
    perro: { m: 'perrito', f: 'perrita', n: 'perro' },
    gato: { m: 'gatico', f: 'gatica', n: 'gato' },
    ave: { m: 'ave', f: 'ave', n: 'ave' },
    reptil: { m: 'reptil', f: 'reptil', n: 'reptil' },
    pez: { m: 'pez', f: 'pez', n: 'pez' },
    conejo: { m: 'conejito', f: 'conejita', n: 'conejo' },
    hamster: { m: 'hámster', f: 'hámster', n: 'hámster' },
    otro: { m: 'animal', f: 'animal', n: 'animal' },
};
