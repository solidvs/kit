import * as UI from '@solidvs/ui';
import {
  Box,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  DatePicker,
  DescriptionList,
  DetailLayout,
  DetailsPanel,
  DynamicTable,
  EmptyState,
  Field,
  Form,
  FormFooter,
  FormRow,
  FormSection,
  Heading,
  Inline,
  LoadingState,
  Lozenge,
  Page,
  PageHeader,
  SectionMessage,
  Select,
  Skeleton,
  Spinner,
  Stack,
  Text,
  TextArea,
  Textfield,
  token,
  type TableColumn,
} from '@solidvs/ui';
import { useState, type ReactNode } from 'react';

/*
 * Sections of the 0.9 components: forms and their controls, messages, the dynamic table and the page
 * of one record. Fixed data, a fixed "today" is not needed: no date shown depends on the clock.
 */

const CARRIERS = [
  { value: '1', label: 'Transportadora Teste Um' },
  { value: '2', label: 'Transportadora Teste Dois' },
  { value: '3', label: 'Rodoviário Exemplo' },
];

const CITIES = [
  'Curitiba/PR', 'Joinville/SC', 'Florianópolis/SC', 'Porto Alegre/RS', 'Londrina/PR', 'Maringá/PR', 'Blumenau/SC', 'Caxias do Sul/RS',
  'São Paulo/SP', 'Campinas/SP', 'Ponta Grossa/PR', 'Chapecó/SC',
].map((label, index) => ({ value: String(index + 1), label }));

function Surface({ children }: { children: ReactNode }) {
  return (
    <Box padding="space.24" style={{ backgroundColor: token('surface'), minHeight: '100vh', boxSizing: 'border-box' }}>
      {children}
    </Box>
  );
}

function FormsDemo() {
  const [name, setName] = useState('Atacado Exemplo do Sul');
  const [carrier, setCarrier] = useState('1');
  const [city, setCity] = useState('');
  const [delivery, setDelivery] = useState('2026-12-14');
  const [scheduled, setScheduled] = useState(true);
  const [scheduleDate, setScheduleDate] = useState('2026-12-16');
  const [palletized, setPalletized] = useState(false);
  const [days, setDays] = useState<string[]>(['seg', 'qua']);
  const [note, setNote] = useState('Receber pela doca 2, das 8h às 16h.');
  const toggleDay = (day: string, on: boolean) => setDays((current) => (on ? [...current, day] : current.filter((d) => d !== day)));
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 560px) minmax(0, 1fr)', gap: token('space.24'), alignItems: 'start' }}>
      <Form onSubmit={() => undefined}>
        <Card
          title="Recebimento do cliente"
          description="Campos obrigatórios estão marcados com um asterisco *"
          footer={
            <FormFooter>
              <Button appearance="subtle">Cancelar</Button>
              <Button appearance="primary" type="submit">
                Gravar
              </Button>
            </FormFooter>
          }
        >
          <Field label="Cliente" isRequired width="large">
            <Textfield value={name} onChange={(event) => setName(event.target.value)} />
          </Field>
          <FormRow>
            <Field label="Transportadora" width="medium">
              <Select options={CARRIERS} value={carrier} onChange={setCarrier} />
            </Field>
            <Field label="Cidade" width="medium" helperMessage="Digite para buscar.">
              <Select options={CITIES} value={city} onChange={setCity} placeholder="Escolha a cidade" isClearable />
            </Field>
          </FormRow>
          <Field label="Data de entrega" width="small" helperMessage="Deixe vazio para limpar a entrega.">
            <DatePicker value={delivery} onChange={setDelivery} />
          </Field>
          <Checkbox label="Entrega com agendamento" isChecked={scheduled} onChange={setScheduled} />
          {scheduled && (
            <Field label="Data do agendamento" isRequired width="small">
              <DatePicker value={scheduleDate} onChange={setScheduleDate} minDate={delivery || undefined} />
            </Field>
          )}
          <FormSection title="Como recebe">
            <CheckboxGroup label="Dias de recebimento" isInline>
              {[
                ['seg', 'Segunda'],
                ['ter', 'Terça'],
                ['qua', 'Quarta'],
                ['qui', 'Quinta'],
                ['sex', 'Sexta'],
              ].map(([value, label]) => (
                <Checkbox key={value} label={label} isChecked={days.includes(value!)} onChange={(on) => toggleDay(value!, on)} />
              ))}
            </CheckboxGroup>
            <Checkbox label="Paletizado" description="A carga chega em paletes padrão PBR." isChecked={palletized} onChange={setPalletized} />
            <Field label="Observação de logística">
              <TextArea value={note} onChange={(event) => setNote(event.target.value)} />
            </Field>
          </FormSection>
        </Card>
      </Form>
      <Card title="Estados">
        <Field label="Obrigatório vazio" isRequired errorMessage="Informe o número da nota." width="medium">
          <Textfield value="" onChange={() => undefined} />
        </Field>
        <Field label="Data fora do prazo" errorMessage="Informe uma data a partir de 10/12/2026." width="small">
          <DatePicker value="2026-12-01" onChange={() => undefined} />
        </Field>
        <Field label="Desabilitado" isDisabled width="medium" helperMessage="Liberado depois da saída da nota.">
          <Select options={CARRIERS} value="2" onChange={() => undefined} />
        </Field>
        <Field label="Data desabilitada" isDisabled width="small">
          <DatePicker value="" onChange={() => undefined} />
        </Field>
        <Inline space="space.16" shouldWrap>
          <Checkbox label="Marcado" isChecked onChange={() => undefined} />
          <Checkbox label="Parcial" isChecked={false} isIndeterminate onChange={() => undefined} />
          <Checkbox label="Desmarcado" isChecked={false} onChange={() => undefined} />
          <Checkbox label="Desabilitado" isChecked isDisabled onChange={() => undefined} />
          <Checkbox label="Inválido" isChecked={false} isInvalid onChange={() => undefined} />
        </Inline>
        <Field label="Compacto" width="medium">
          <Select options={CARRIERS} value="" onChange={() => undefined} isCompact placeholder="Todas" />
        </Field>
      </Card>
    </div>
  );
}

type Invoice = { id: number; numero: string; cliente: string; cidade: string; saida: string; valor: number; situacao: 'Entregue' | 'Em trânsito' | 'Atrasada' };

const INVOICES: Invoice[] = [
  { id: 1, numero: '104512', cliente: 'Atacado Exemplo do Sul SA', cidade: 'Curitiba/PR', saida: '02/12/2026', valor: 18450.9, situacao: 'Entregue' },
  { id: 2, numero: '104518', cliente: 'Mercado Central Ltda', cidade: 'Joinville/SC', saida: '03/12/2026', valor: 7320, situacao: 'Em trânsito' },
  { id: 3, numero: '104533', cliente: 'Distribuidora Norte', cidade: 'Londrina/PR', saida: '28/11/2026', valor: 25210.45, situacao: 'Atrasada' },
  { id: 4, numero: '104540', cliente: 'Padaria Sol', cidade: 'Florianópolis/SC', saida: '04/12/2026', valor: 980.5, situacao: 'Em trânsito' },
  { id: 5, numero: '104547', cliente: 'Atacado Exemplo do Sul SA', cidade: 'Curitiba/PR', saida: '05/12/2026', valor: 12002, situacao: 'Entregue' },
];

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const STATUS: Record<Invoice['situacao'], 'success' | 'inprogress' | 'removed'> = { Entregue: 'success', 'Em trânsito': 'inprogress', Atrasada: 'removed' };

const COLUMNS: TableColumn<Invoice>[] = [
  { key: 'numero', label: 'Nota', render: (row) => <Text weight="medium">{row.numero}</Text>, sortValue: (row) => row.numero, width: '96px' },
  { key: 'cliente', label: 'Cliente', render: (row) => row.cliente, sortValue: (row) => row.cliente },
  { key: 'cidade', label: 'Cidade', render: (row) => row.cidade, sortValue: (row) => row.cidade },
  { key: 'saida', label: 'Saída', render: (row) => row.saida, sortValue: (row) => row.saida.split('/').reverse().join('') },
  { key: 'valor', label: 'Valor', render: (row) => money(row.valor), sortValue: (row) => row.valor, align: 'end' },
  { key: 'situacao', label: 'Situação', render: (row) => <Lozenge appearance={STATUS[row.situacao]}>{row.situacao}</Lozenge> },
];

function TableDemo() {
  const [carrier, setCarrier] = useState('');
  const [from, setFrom] = useState('2026-11-01');
  return (
    <Stack space="space.32">
      <Stack space="space.12">
        <Heading size="small" as="h2">
          Com filtros, ordenação e contagem
        </Heading>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: token('space.8'), alignItems: 'flex-end' }}>
          <Field label="Buscar" isLabelHidden width="medium">
            <Textfield placeholder="Nota ou cliente" isCompact elemBeforeInput={<span style={{ display: 'flex', paddingInlineStart: token('space.8') }}><UI.SearchIcon label="" /></span>} />
          </Field>
          <Field label="Transportadora" isLabelHidden width="medium">
            <Select options={CARRIERS} value={carrier} onChange={setCarrier} placeholder="Todas as transportadoras" isCompact isClearable />
          </Field>
          <Field label="Saída a partir de" isLabelHidden width="small">
            <DatePicker value={from} onChange={setFrom} isCompact />
          </Field>
        </div>
        <DynamicTable label="Notas" rows={INVOICES} columns={COLUMNS} rowKey={(row) => row.id} onRowClick={() => undefined} rowLabel={(row) => `Abrir nota ${row.numero}`} defaultSort={{ key: 'saida', order: 'DESC' }} showCount />
      </Stack>
      <Stack space="space.12">
        <Heading size="small" as="h2">
          Paginada
        </Heading>
        <DynamicTable label="Notas paginadas" rows={INVOICES} columns={COLUMNS} rowKey={(row) => row.id} rowsPerPage={3} />
      </Stack>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: token('space.24') }}>
        <Stack space="space.12">
          <Heading size="small" as="h2">
            Vazia
          </Heading>
          <DynamicTable
            label="Notas sem resultado"
            rows={[]}
            columns={COLUMNS.slice(0, 4)}
            rowKey={(row) => row.id}
            emptyView={<EmptyState width="narrow" headingLevel={3} icon={UI.SearchIcon} header="Nenhuma nota encontrada" description="Mude os filtros ou o período para ver outras notas." />}
          />
        </Stack>
        <Stack space="space.12">
          <Heading size="small" as="h2">
            Carregando
          </Heading>
          <DynamicTable label="Notas carregando" rows={INVOICES.slice(0, 3)} columns={COLUMNS.slice(0, 4)} rowKey={(row) => row.id} isLoading />
        </Stack>
      </div>
    </Stack>
  );
}

function MessagesDemo() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: token('space.24'), alignItems: 'start' }}>
      <Stack space="space.12">
        <SectionMessage title="Datas gravadas">As datas foram gravadas em 3 notas.</SectionMessage>
        <SectionMessage appearance="success" title="Datas gravadas">
          As datas foram gravadas em 3 notas.
        </SectionMessage>
        <SectionMessage appearance="warning" title="Esta nota ainda não saiu" actions={[{ label: 'Ver notas sem saída', href: '#notas' }]}>
          As datas só podem ser informadas depois da saída.
        </SectionMessage>
        <SectionMessage appearance="error" title="Não foi possível gravar">
          <ul>
            <li>A data de agendamento é anterior à saída.</li>
            <li>A nota 104518 não pertence a esta transportadora.</li>
          </ul>
        </SectionMessage>
        <SectionMessage appearance="discovery">O filtro por cidade agora lembra a última escolha.</SectionMessage>
      </Stack>
      <Stack space="space.24">
        <Card>
          <EmptyState icon={UI.InboxIcon} header="Nenhuma cotação aberta" description="Quando um comprador abrir uma cotação para você, ela aparece aqui." primaryAction={<Button appearance="primary">Atualizar</Button>} />
        </Card>
        <Card title="Carregando">
          <Inline space="space.24" alignBlock="center">
            <Spinner size="small" />
            <Spinner />
            <Spinner size="large" />
          </Inline>
          <Stack space="space.8">
            <Skeleton width="40%" />
            <Skeleton />
            <Skeleton width="75%" />
          </Stack>
        </Card>
        <Card>
          <LoadingState>Carregando as notas…</LoadingState>
        </Card>
      </Stack>
    </div>
  );
}

/** The page of one record, the "Nota" pattern: header, the work in the main column, details beside it. */
export function RecordDemo() {
  const [delivery, setDelivery] = useState('2026-12-14');
  const [scheduled, setScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [chosen, setChosen] = useState<number[]>([]);
  const similar = INVOICES.slice(3);
  const all = chosen.length === similar.length;
  return (
    <Page
      width="wide"
      header={
        <PageHeader
          breadcrumbs={[{ label: 'Notas', href: '#notas' }]}
          title="Nota 104518"
          titleAfter={<Lozenge appearance="inprogress">Em trânsito</Lozenge>}
        />
      }
    >
      <DetailLayout
        aside={
          <>
            <DetailsPanel
              title="Detalhes"
              items={[
                { label: 'Empresa', value: '01 · Matriz' },
                { label: 'Emissão', value: '02/12/2026' },
                { label: 'Saída', value: '03/12/2026' },
                { label: 'Cliente', value: 'Mercado Central Ltda' },
                { label: 'Cidade', value: 'Joinville/SC' },
                { label: 'Transportadora', value: 'Transportadora Teste Um' },
                { label: 'Redespacho', value: null },
                { label: 'Pedido', value: '88213' },
                { label: 'Valor', value: money(7320) },
                { label: 'Peso bruto', value: '1.240 kg' },
                { label: 'Volumes', value: '32' },
              ]}
            />
          </>
        }
      >
        <Form onSubmit={() => undefined}>
          <Card
            title="Informar datas"
            footer={
              <FormFooter>
                <Button appearance="primary" type="submit">
                  Gravar
                </Button>
              </FormFooter>
            }
          >
            <Field label="Data de entrega" width="small" helperMessage="Deixe vazio para limpar a entrega.">
              <DatePicker value={delivery} onChange={setDelivery} minDate="2026-12-03" />
            </Field>
            <Checkbox label="Entrega com agendamento" isChecked={scheduled} onChange={(on) => { setScheduled(on); if (!on) setScheduleDate(''); }} />
            {scheduled && (
              <Field label="Data do agendamento" isRequired width="small">
                <DatePicker value={scheduleDate} onChange={setScheduleDate} minDate="2026-12-03" />
              </Field>
            )}
            <CheckboxGroup label="Notas similares" description="Mesmo cliente, cidade, saída e transportadora. Marque as que recebem as mesmas datas.">
              <Checkbox
                label={`Todas (${similar.length})`}
                isChecked={all}
                isIndeterminate={chosen.length > 0 && !all}
                onChange={(on) => setChosen(on ? similar.map((s) => s.id) : [])}
              />
              {similar.map((s) => (
                <Checkbox
                  key={s.id}
                  label={`Nota ${s.numero}`}
                  description="Entrega — · Agendamento —"
                  isChecked={chosen.includes(s.id)}
                  onChange={(on) => setChosen((c) => (on ? [...c, s.id] : c.filter((x) => x !== s.id)))}
                />
              ))}
            </CheckboxGroup>
          </Card>
        </Form>
        <Card title="Recebimento do cliente">
          <DescriptionList
            layout="vertical"
            items={[
              { label: 'CNPJ', value: '55.555.555/0001-55' },
              { label: 'Exige agendamento', value: 'Sim' },
              { label: 'Responsável', value: 'Marina Lopes' },
              { label: 'E-mail do agendamento', value: 'agenda@exemplo.com.br' },
              { label: 'Telefone', value: '(41) 3333-0000' },
              { label: 'Horário', value: '8h às 16h' },
              { label: 'Observação de logística', value: 'Receber pela doca 2.', isWide: true },
            ]}
          />
        </Card>
      </DetailLayout>
    </Page>
  );
}

export const FORM_SECTIONS: Record<string, () => ReactNode> = {
  forms: () => (
    <Surface>
      <FormsDemo />
    </Surface>
  ),
  table: () => (
    <Surface>
      <TableDemo />
    </Surface>
  ),
  messages: () => (
    <Surface>
      <MessagesDemo />
    </Surface>
  ),
};
