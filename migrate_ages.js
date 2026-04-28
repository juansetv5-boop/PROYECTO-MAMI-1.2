const { createClient } = require('./node_modules/@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Manually read .env.local
const envPath = path.join(__dirname, '.env.local');
const envContent = fs.readFileSync(envPath, 'utf8');
const env = {};
envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) env[key.trim()] = value.trim();
});

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

const calculateAgeRange = (edad) => {
    if (edad === null || edad === undefined) return 'Otro/Revisión';
    const n = parseInt(edad);
    if (isNaN(n)) return 'Otro/Revisión';
    if (n >= 2 && n <= 4) return '2 a 4 años';
    if (n >= 5 && n <= 7) return '5 a 7 años';
    if (n >= 8 && n <= 11) return '8 a 11 años';
    if (n >= 12 && n <= 14) return '12 a 14 años';
    return 'Otro/Revisión';
};

async function migrate() {
    console.log('Iniciando migración de rangos de edad...');
    const { data: patients, error } = await supabase.from('pacientes').select('id, edad');

    if (error) {
        console.error('Error al obtener pacientes:', error);
        return;
    }

    console.log(`Encontrados ${patients.length} pacientes. Actualizando...`);

    for (const p of patients) {
        const newRange = calculateAgeRange(p.edad);
        const { error: updateError } = await supabase
            .from('pacientes')
            .update({ rango_edad: newRange })
            .eq('id', p.id);

        if (updateError) {
            console.error(`Error al actualizar paciente ${p.id}:`, updateError);
        } else {
            console.log(`Paciente ${p.id} (Edad: ${p.edad}) -> ${newRange}`);
        }
    }

    console.log('Migración completada.');
}

migrate();
