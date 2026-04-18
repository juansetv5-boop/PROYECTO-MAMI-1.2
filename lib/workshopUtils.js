import { Heart, Brain, MessageSquare } from 'lucide-react';

export const AGE_RANGES = ['2 a 4 años', '5 a 7 años', '8 años (Transición)', '9 a 11 años', '12 a 14 años'];

export const CATEGORIES = [
    { id: 'Emoción', name: 'Inteligencia Emocional', tag: 'Emoción', icon: Heart, color: 'text-rose-500', bg: 'bg-rose-50', from: 'from-rose-500', to: 'to-rose-600' },
    { id: 'Atención', name: 'Atención y Memoria', tag: 'Atención', icon: Brain, color: 'text-purple-500', bg: 'bg-purple-50', from: 'from-purple-500', to: 'to-purple-600' },
    { id: 'Lenguaje', name: 'Habilidades de Lenguaje', tag: 'Lenguaje', icon: MessageSquare, color: 'text-blue-500', bg: 'bg-blue-50', from: 'from-blue-500', to: 'to-blue-600' }
];

export const generateWorkshops = (patients) => {
    const ready = [];
    const pending = [];
    const pairs = [[CATEGORIES[0], CATEGORIES[2]], [CATEGORIES[1], CATEGORIES[2]], [CATEGORIES[0], CATEGORIES[1]]];

    AGE_RANGES.forEach(range => {
        const patientsInRange = patients.filter(p => p.rango_edad === range);
        let childrenAssignedToIntegral = new Set();

        const clusterByOriginFunc = (group) => {
            const origins = {};
            group.forEach(p => {
                const origin = p.procedencia && p.procedencia.toLowerCase() !== 'particular' ? p.procedencia : 'Particular';
                if (!origins[origin]) origins[origin] = [];
                origins[origin].push(p);
            });
            return origins;
        };

        // 1. Integral Workshops
        pairs.forEach(([catA, catB]) => {
            const potentialIntegralGroup = patientsInRange.filter(p => {
                const sects = (p.sectores || []).map(s => s.toLowerCase());
                return sects.some(s => s.includes(catA.tag.toLowerCase())) && sects.some(s => s.includes(catB.tag.toLowerCase()));
            });

            if (potentialIntegralGroup.length > 0) {
                const originClusters = clusterByOriginFunc(potentialIntegralGroup);
                Object.entries(originClusters).forEach(([originName, group]) => {
                    const wsData = {
                        isIntegral: true,
                        title: `Taller Integral: ${catA.tag} y ${catB.tag}`,
                        range,
                        origin: originName,
                        children: group,
                        categoryA: catA,
                        categoryB: catB,
                        gradient: `from-${catA.from.split('-')[1]}-${catA.from.split('-')[2]} to-${catB.to.split('-')[1]}-${catB.to.split('-')[2]}`
                    };

                    if (group.length >= 5) {
                        const numGroups = Math.ceil(group.length / 10);
                        const groupSize = Math.ceil(group.length / numGroups);
                        for (let i = 0; i < numGroups; i++) {
                            const subGroup = group.slice(i * groupSize, (i + 1) * groupSize);
                            const groupSuffix = numGroups > 1 ? ` (G.${String.fromCharCode(65 + i)})` : '';
                            const sourceTag = originName !== 'Particular' ? ` - ${originName}` : '';
                            ready.push({ ...wsData, id: `INT-${range}-${catA.tag}-${catB.tag}-${originName}-${i}`, title: `${wsData.title}${sourceTag}${groupSuffix}`, children: subGroup });
                        }
                        group.forEach(p => childrenAssignedToIntegral.add(`${p.id}-${catA.tag}-${catB.tag}`));
                    } else {
                        pending.push({ ...wsData, id: `PEND-INT-${range}-${catA.tag}-${catB.tag}-${originName}` });
                    }
                });
            }
        });

        // 2. Individual Workshops
        CATEGORIES.forEach(cat => {
            const potentialGroup = patientsInRange.filter(p => {
                const sects = (p.sectores || []).map(s => s.toLowerCase());
                const hasTag = sects.some(s => s.includes(cat.tag.toLowerCase()));
                if (!hasTag) return false;
                const otherCats = CATEGORIES.filter(c => c.tag !== cat.tag);
                const isPartOfAnyIntegral = otherCats.some(other => childrenAssignedToIntegral.has(`${p.id}-${cat.tag}-${other.tag}`) || childrenAssignedToIntegral.has(`${p.id}-${other.tag}-${cat.tag}`));
                return !isPartOfAnyIntegral;
            }).map(p => ({ ...p, isDouble: (p.sectores || []).length > 1 }));

            const originClusters = clusterByOriginFunc(potentialGroup);
            Object.entries(originClusters).forEach(([originName, group]) => {
                const wsData = {
                    range,
                    origin: originName,
                    children: group,
                    category: cat,
                    title: `Taller de ${cat.name}`
                };

                if (group.length >= 5) {
                    const numGroups = Math.ceil(group.length / 10);
                    const groupSize = Math.ceil(group.length / numGroups);
                    for (let i = 0; i < numGroups; i++) {
                        const subGroup = group.slice(i * groupSize, (i + 1) * groupSize);
                        const groupSuffix = numGroups > 1 ? ` (G.${String.fromCharCode(65 + i)})` : '';
                        const sourceTag = originName !== 'Particular' ? ` - ${originName}` : '';
                        ready.push({ ...wsData, id: `${range}-${cat.tag}-${originName}-${i}`, title: `${wsData.title}${sourceTag}${groupSuffix}`, children: subGroup });
                    }
                } else if (group.length > 0) {
                    pending.push({ ...wsData, id: `PEND-${range}-${cat.tag}-${originName}` });
                }
            });
        });
    });
    return { ready, pending };
};
