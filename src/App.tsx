import { Cabecalho } from '@/componentes/Cabecalho';
import { Abertura } from '@/secoes/Abertura';
import { Contato } from '@/secoes/Contato';
import { Entrega } from '@/secoes/Entrega';
import { MonteSeuVaso } from '@/secoes/MonteSeuVaso';
import { Vendedores } from '@/secoes/Vendedores';
import { Vitrine } from '@/secoes/Vitrine';

export function App() {
  return (
    <>
      <Cabecalho />
      <main>
        <Abertura />
        <Vendedores />
        <Vitrine />
        <MonteSeuVaso />
        <Entrega />
      </main>
      <Contato />
    </>
  );
}
