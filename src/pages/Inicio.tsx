import { Cabecalho } from '@/components/Cabecalho';
import { useMedirComAsFontes } from '@/hooks/useMedirComAsFontes';
import { usePassagemDeSecao } from '@/hooks/usePassagemDeSecao';
import { useSecaoNoEndereco } from '@/hooks/useSecaoNoEndereco';
import { useTextosSurgindo } from '@/hooks/useTextosSurgindo';
import { Abertura } from '@/sections/Abertura';
import { Avaliacoes } from '@/sections/Avaliacoes';
import { ComoFunciona } from '@/sections/ComoFunciona';
import { Contato } from '@/sections/Contato';
import { Entrega } from '@/sections/Entrega';
import { PreviaDeCuidados } from '@/sections/PreviaDeCuidados';
import { Vasos } from '@/sections/Vasos';
import { Vendedores } from '@/sections/Vendedores';
import { Vitrine } from '@/sections/Vitrine';

export function Inicio() {
  useMedirComAsFontes();
  useTextosSurgindo();
  useSecaoNoEndereco();
  usePassagemDeSecao();

  return (
    <>
      <Cabecalho naPaginaInicial />
      <main>
        <Abertura />
        <ComoFunciona />
        <Vitrine />
        <Vasos />
        <Entrega />
        <PreviaDeCuidados />
        <Avaliacoes />
        <Vendedores />
      </main>
      <Contato />
    </>
  );
}
