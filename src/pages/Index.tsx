import Home from '@/components/ticos/Home';
import HomeMobile from '@/components/ticos/HomeMobile';
import {useEhMobile} from '@/lib/useEhMobile';

// Home da Tico's Pizzaria. A campanha de indicações (consulta de CPF na API da Impacto)
// saiu daqui: ela não deve receber dados de clientes da pizzaria.
// Celular e desktop são estruturas diferentes: a escolha é feita antes de renderizar.
const Index = () => (useEhMobile() ? <HomeMobile/> : <Home/>);

export default Index;
