export const calculateStatus = (edad, sectorsCount) => {
    if (edad === null || sectorsCount === 0) {
        return 'RED';
    } else if (sectorsCount >= 2) {
        return 'BLUE';
    } else if (sectorsCount === 1) {
        return 'GREEN';
    }
    return 'RED';
};

export const getStatusStyles = (status) => {
    switch (status) {
        case 'GREEN':
            return {
                bg: 'bg-emerald-50',
                dot: 'bg-emerald-500',
                text: 'text-emerald-700',
                border: 'border-emerald-100',
                label: 'Normal'
            };
        case 'BLUE':
            return {
                bg: 'bg-blue-50',
                dot: 'bg-blue-500',
                text: 'text-blue-700',
                border: 'border-blue-100',
                label: 'Múltiple'
            };
        case 'RED':
            return {
                bg: 'bg-red-50',
                dot: 'bg-red-500',
                text: 'text-red-700',
                border: 'border-red-100',
                label: 'Revisión'
            };
        default:
            return {
                bg: 'bg-slate-50',
                dot: 'bg-slate-500',
                text: 'text-slate-700',
                border: 'border-slate-100',
                label: 'Desconocido'
            };
    }
};

export const calculateAgeRange = (edad) => {
    if (edad === null || edad === undefined) return 'Otro/Revisión';

    const n = parseInt(edad);
    if (isNaN(n)) return 'Otro/Revisión';

    if (n >= 2 && n <= 4) return '2 a 4 años';
    if (n >= 5 && n <= 7) return '5 a 7 años';
    if (n >= 8 && n <= 11) return '8 a 11 años';
    if (n >= 12 && n <= 14) return '12 a 14 años';

    return 'Otro/Revisión';
};
