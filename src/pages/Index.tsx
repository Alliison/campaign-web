import { lazy, Suspense } from 'react';
import {useEhMobile} from '@/lib/useEhMobile';

// Home da Tico's Pizzaria. A campanha de indicações (consulta de CPF na API da Impacto)
// saiu daqui: ela não deve receber dados de clientes da pizzaria.
// Celular e desktop são estruturas diferentes: a escolha é feita antes de renderizar.
// Só o layout que a tela usa é baixado: o celular não carrega o código do desktop, e vice-versa.
const Home = lazy(() => import('@/components/ticos/Home'));
const HomeMobile = lazy(() => import('@/components/ticos/HomeMobile'));

const Index = () => {
    const mobile = useEhMobile();
    return <Suspense fallback={null}>{mobile ? <HomeMobile/> : <Home/>}</Suspense>;
};

export default Index;
