import BrennkalenderGraph from '@/components/BrennkalenderGraph';
import { readBurningCalendarCSV } from './readBurningCalendarCSV';

export default async function Home() {
  // Sonst eher über einen useEffect asynchron zu laden, aber hier wird serverseitig von der Festplatte geladen, deshalb pseudo-synchron.
  const data = await readBurningCalendarCSV();
  return <BrennkalenderGraph data={data} />;
}
