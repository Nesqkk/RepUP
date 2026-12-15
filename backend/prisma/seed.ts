import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();
async function main(){
 for(const [name,muscle] of [['Supino reto','Peito'],['Agachamento','Pernas'],['Remada baixa','Costas'],['Rosca direta','Bíceps'],['Desenvolvimento','Ombros'],['Tríceps na polia','Tríceps']]) await db.exercise.upsert({where:{name},update:{muscle},create:{name,muscle}});
}
main().finally(()=>db.$disconnect());
