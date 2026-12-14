import * as UI from '@solidvs/ui';
import {
  AppShell,
  Button,
  DropdownItem,
  DropdownItemRadio,
  DropdownItemRadioGroup,
  DropdownMenu,
  DynamicTable,
  EmptyState,
  FilterBar,
  FilterButton,
  Lozenge,
  MoreActions,
  Page,
  PageHeader,
  SearchField,
  SegmentedControl,
  SideNavMenu,
  type FilterPeriod,
  type TableColumn,
} from '@solidvs/ui';
import { useState, type ReactNode } from 'react';

/*
 * The page header and the filter bar (layout rules 1 and 6), in the Jira pattern: a list of a
 * carrier's invoices with breadcrumbs, title, actions, the view switch and "…", then the filter bar;
 * and a register with tabs and a search only. Fictitious data of the Transportes portal.
 */

const noop = () => undefined;

type Situation = 'pendente' | 'entregue' | 'atrasada' | 'sem-saida';
type InvoiceRow = { id: number; numero: string; cliente: string; cidade: string; transportadora: string; emissao: string; situacao: Situation; valor: number };

const SITUATIONS: { value: Situation; label: string; look: 'moved' | 'success' | 'removed' | 'default' }[] = [
  { value: 'pendente', label: 'Pendente', look: 'moved' },
  { value: 'entregue', label: 'Entregue', look: 'success' },
  { value: 'atrasada', label: 'Atrasada', look: 'removed' },
  { value: 'sem-saida', label: 'Sem saída', look: 'default' },
];

const CUSTOMERS = ['Mercado Central Ltda', 'Atacado Sul S.A.', 'Farmácia Boa Saúde', 'Distribuidora Litoral', 'Supermercado Vale Verde', 'Casa do Lar Comércio'];
const CITIES = ['Joinville/SC', 'Curitiba/PR', 'Blumenau/SC', 'Londrina/PR', 'Porto Alegre/RS', 'Chapecó/SC'];
const CARRIERS = [
  { value: '101', label: 'Transportadora Teste Um' },
  { value: '102', label: 'Transportadora Teste Dois' },
  { value: '103', label: 'Rodoviário Exemplo' },
];

const INVOICES: InvoiceRow[] = Array.from({ length: 36 }, (_, index) => ({
  id: index + 1,
  numero: String(104500 + index * 7),
  cliente: CUSTOMERS[index % CUSTOMERS.length]!,
  cidade: CITIES[(index * 5) % CITIES.length]!,
  transportadora: CARRIERS[index % CARRIERS.length]!.label,
  emissao: `${String(1 + (index % 10)).padStart(2, '0')}/12/2026`,
  situacao: SITUATIONS[(index * 3) % SITUATIONS.length]!.value,
  valor: 1250 + ((index * 977) % 9000),
}));

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const COLUMNS: TableColumn<InvoiceRow>[] = [
  { key: 'numero', label: 'Nota', render: (row) => row.numero, sortValue: (row) => Number(row.numero) },
  { key: 'emissao', label: 'Emissão', render: (row) => row.emissao },
  { key: 'cliente', label: 'Cliente', render: (row) => row.cliente, sortValue: (row) => row.cliente },
  { key: 'cidade', label: 'Cidade', render: (row) => row.cidade },
  { key: 'transportadora', label: 'Transportadora', render: (row) => row.transportadora },
  {
    key: 'situacao',
    label: 'Situação',
    render: (row) => {
      const situation = SITUATIONS.find((s) => s.value === row.situacao)!;
      return <Lozenge appearance={situation.look}>{situation.label}</Lozenge>;
    },
  },
  { key: 'valor', label: 'Valor', align: 'end', render: (row) => money(row.valor), sortValue: (row) => row.valor },
];

function Shell({ selectedId, children }: { selectedId: string; children: ReactNode }) {
  return (
    <AppShell
      systemName="Transportes"
      systemIcon={{ glyph: 'clasp', color: 'blue' }}
      userName="Ana Souza"
      userEmail="ana.souza@exemplo.com.br"
      onSignOut={noop}
      sideNav={
        <SideNavMenu
          selectedId={selectedId}
          sections={[
            {
              id: 'main',
              items: [
                { id: 'home', label: 'Início', href: '#home', icon: UI.HomeIcon },
                { id: 'notas', label: 'Notas', href: '#notas', icon: UI.InvoiceIcon },
                { id: 'ocorrencias', label: 'Ocorrências', href: '#ocorrencias', icon: UI.OccurrenceIcon },
                { id: 'cadastros', label: 'Cadastros', href: '#cadastros', icon: UI.RegisterIcon },
              ],
            },
          ]}
        />
      }
    >
      {children}
    </AppShell>
  );
}

type Filters = { busca: string; situacao: string[]; transportadora: string; emissao: FilterPeriod; uf: string; valorDe: string; valorAte: string };
const NO_FILTERS: Filters = { busca: '', situacao: [], transportadora: '', emissao: { from: '', to: '' }, uf: '', valorDe: '', valorAte: '' };

/** Columns of a list wider than the page: the table scrolls sideways, its header still follows the page. */
const WIDE_COLUMNS: TableColumn<InvoiceRow>[] = [
  ...COLUMNS.slice(0, 2),
  { key: 'pedido', label: 'Pedido', render: (row) => String(880000 + row.id * 13) },
  { key: 'saida', label: 'Saída', render: (row) => row.emissao },
  { key: 'previsao', label: 'Previsão', render: (row) => `${String(11 + (row.id % 15)).padStart(2, '0')}/12/2026` },
  ...COLUMNS.slice(2, 5),
  { key: 'vendedor', label: 'Vendedor', render: (row) => ['Carla Mendes', 'João Pereira', 'Marta Lima'][row.id % 3] },
  { key: 'volumes', label: 'Volumes', align: 'end', render: (row) => String(1 + (row.id % 9)) },
  { key: 'peso', label: 'Peso (kg)', align: 'end', render: (row) => String(120 + row.id * 17) },
  ...COLUMNS.slice(5),
];

/**
 * The list of the print: header with actions and view switch, then the filter bar; `applied` starts
 * with filters on, `isWide` shows more columns than fit. Notas is the root of its item: the breadcrumb
 * is the system's name.
 */
function InvoicesDemo({ applied = false, isWide = false }: { applied?: boolean; isWide?: boolean }) {
  const [view, setView] = useState<'lista' | 'detalhes'>('lista');
  const [order, setOrder] = useState('emissao');
  const [filters, setFilters] = useState<Filters>(
    applied ? { ...NO_FILTERS, busca: 'mercado', situacao: ['pendente', 'atrasada'], emissao: { from: '2026-12-01', to: '2026-12-10' } } : NO_FILTERS,
  );
  const [valueDraft, setValueDraft] = useState({ de: '', ate: '' });
  const set = (patch: Partial<Filters>) => setFilters((current) => ({ ...current, ...patch }));
  const isFiltered = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);
  const rows = INVOICES.filter(
    (row) =>
      (!filters.busca || `${row.numero} ${row.cliente}`.toLowerCase().includes(filters.busca.toLowerCase())) &&
      (filters.situacao.length === 0 || filters.situacao.includes(row.situacao)) &&
      (!filters.transportadora || row.transportadora === CARRIERS.find((c) => c.value === filters.transportadora)?.label),
  );
  const valueSummary = [filters.valorDe && `de ${filters.valorDe}`, filters.valorAte && `até ${filters.valorAte}`].filter(Boolean).join(' ');
  return (
    <Page
      header={
        <PageHeader
          title="Notas"
          actions={
            <>
              <Button>Minhas notas</Button>
              <DropdownMenu
                placement="bottom-end"
                trigger={<Button iconAfter={UI.ChevronDownIcon}>Classificar por</Button>}
              >
                <DropdownItemRadioGroup title="Classificar por" value={order} onChange={setOrder}>
                  <DropdownItemRadio value="emissao">Emissão</DropdownItemRadio>
                  <DropdownItemRadio value="numero">Número da nota</DropdownItemRadio>
                  <DropdownItemRadio value="valor">Valor</DropdownItemRadio>
                </DropdownItemRadioGroup>
              </DropdownMenu>
              <SegmentedControl
                label="Visualização"
                value={view}
                onChange={setView}
                options={[
                  { value: 'lista', label: 'Visualização de lista', icon: UI.ListBulletedIcon },
                  { value: 'detalhes', label: 'Visualização com detalhes', icon: UI.BoardIcon },
                ]}
              />
              <MoreActions>
                <DropdownItem onClick={noop}>Exportar para Excel</DropdownItem>
                <DropdownItem onClick={noop}>Escolher colunas</DropdownItem>
              </MoreActions>
            </>
          }
          bottomBar={
            <FilterBar
              isFiltered={isFiltered}
              onReset={() => setFilters(NO_FILTERS)}
              more={[
                {
                  id: 'uf',
                  label: 'UF',
                  isApplied: filters.uf !== '',
                  onRemove: () => set({ uf: '' }),
                  filter: (
                    <FilterButton
                      type="single"
                      label="UF"
                      value={filters.uf}
                      onChange={(uf) => set({ uf })}
                      options={['PR', 'RS', 'SC'].map((uf) => ({ value: uf, label: uf }))}
                    />
                  ),
                },
                {
                  id: 'valor',
                  label: 'Valor',
                  isApplied: filters.valorDe !== '' || filters.valorAte !== '',
                  onRemove: () => set({ valorDe: '', valorAte: '' }),
                  filter: (
                    <FilterButton
                      type="custom"
                      label="Valor"
                      isApplied={filters.valorDe !== '' || filters.valorAte !== ''}
                      summary={valueSummary}
                      onOpen={() => setValueDraft({ de: filters.valorDe, ate: filters.valorAte })}
                      onApply={() => set({ valorDe: valueDraft.de, valorAte: valueDraft.ate })}
                      onClear={() => set({ valorDe: '', valorAte: '' })}
                    >
                      <UI.FormRow>
                        <UI.Field label="De" width="small">
                          <UI.Textfield isCompact inputMode="decimal" value={valueDraft.de} onChange={(e) => setValueDraft((d) => ({ ...d, de: e.target.value }))} />
                        </UI.Field>
                        <UI.Field label="Até" width="small">
                          <UI.Textfield isCompact inputMode="decimal" value={valueDraft.ate} onChange={(e) => setValueDraft((d) => ({ ...d, ate: e.target.value }))} />
                        </UI.Field>
                      </UI.FormRow>
                    </FilterButton>
                  ),
                },
              ]}
            >
              <SearchField placeholder="Pesquisar notas" value={filters.busca} onSearch={(busca) => set({ busca })} />
              <FilterButton type="multi" label="Situação" options={SITUATIONS} value={filters.situacao} onChange={(situacao) => set({ situacao })} />
              <FilterButton type="single" label="Transportadora" options={CARRIERS} value={filters.transportadora} onChange={(transportadora) => set({ transportadora })} />
              <FilterButton type="period" label="Emissão" value={filters.emissao} onChange={(emissao) => set({ emissao })} />
            </FilterBar>
          }
        />
      }
    >
      <DynamicTable
        label="Notas"
        rows={rows}
        columns={isWide ? WIDE_COLUMNS : COLUMNS}
        rowKey={(row) => row.id}
        onRowClick={noop}
        rowLabel={(row) => `Abrir nota ${row.numero}`}
        showCount
        emptyView={<EmptyState width="narrow" headingLevel={3} icon={UI.SearchIcon} header="Nenhuma nota encontrada" description="Mude os filtros para ver outras notas." />}
      />
    </Page>
  );
}

type CustomerRow = { codigo: number; cnpj: string; nome: string; regional: string };
const CUSTOMER_ROWS: CustomerRow[] = CUSTOMERS.map((nome, index) => ({
  codigo: 2000 + index,
  cnpj: `${String(11 + index * 11).padStart(2, '0')}.${String(222 + index).padStart(3, '0')}.333/0001-${String(40 + index).padStart(2, '0')}`,
  nome,
  regional: ['Sul', 'Litoral', 'Oeste'][index % 3]!,
}));

/** A register with the item's tabs (layout rules 1a) and a search only. */
function CustomersDemo() {
  const [busca, setBusca] = useState('');
  const rows = CUSTOMER_ROWS.filter((row) => !busca || `${row.nome} ${row.cnpj}`.toLowerCase().includes(busca.toLowerCase()));
  return (
    <Page
      header={
        <PageHeader
          title="Cadastros"
          tabs={['Clientes', 'Cidades', 'Transportadoras', 'Regionais', 'Tipos de operação', 'Canais', 'Feriados', 'Parâmetros'].map((label) => ({
            id: label,
            label,
            href: `#${label}`,
          }))}
          selectedTabId="Clientes"
          tabsLabel="Telas de Cadastros"
          bottomBar={
            <FilterBar isFiltered={busca !== ''} onReset={() => setBusca('')}>
              <SearchField placeholder="Pesquisar por nome ou CNPJ" value={busca} onSearch={setBusca} />
            </FilterBar>
          }
        />
      }
    >
      <DynamicTable
        label="Clientes"
        rows={rows}
        columns={[
          { key: 'cnpj', label: 'CNPJ', render: (row) => row.cnpj },
          { key: 'nome', label: 'Nome', render: (row) => row.nome },
          { key: 'regional', label: 'Regional', render: (row) => row.regional },
        ]}
        rowKey={(row) => row.codigo}
        onRowClick={noop}
        rowLabel={(row) => `Abrir o cliente ${row.nome}`}
        showCount
      />
    </Page>
  );
}

/** A root page: its breadcrumb is the system's name, the title where every other title is. */
function HomeDemo() {
  return (
    <Page header={<PageHeader title="Início" />}>
      <UI.Text color="text.muted">Na página raiz a trilha é o nome do sistema, e o título fica na mesma altura do título das outras páginas.</UI.Text>
    </Page>
  );
}

export const PAGE_SECTIONS: Record<string, () => ReactNode> = {
  'page-header': () => (
    <Shell selectedId="notas">
      <InvoicesDemo />
    </Shell>
  ),
  'page-header-filtered': () => (
    <Shell selectedId="notas">
      <InvoicesDemo applied />
    </Shell>
  ),
  'page-header-tabs': () => (
    <Shell selectedId="cadastros">
      <CustomersDemo />
    </Shell>
  ),
  'page-header-wide': () => (
    <Shell selectedId="notas">
      <InvoicesDemo isWide />
    </Shell>
  ),
  'page-header-root': () => (
    <Shell selectedId="home">
      <HomeDemo />
    </Shell>
  ),
};
