import * as UI from '@solidvs/ui';
import {
  AppShell,
  AreaPage,
  Avatar,
  Board,
  Box,
  Button,
  Heading,
  IconButton,
  Inline,
  Lozenge,
  Modal,
  PlatformProvider,
  PROJECT_MARK_COLORS,
  PROJECT_MARK_GLYPHS,
  ProjectMark,
  ProjectPage,
  ProjectsMenuItem,
  SideNavMenu,
  Stack,
  STATUS_STAGES,
  StatusBadge,
  Text,
  token,
  type BoardColumnData,
  type ColorMode,
  type IconProps,
} from '@solidvs/ui';
import { useState, type ComponentType, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

import { FORM_SECTIONS, RecordDemo } from './sections-forms';
import { MORE_SECTIONS } from './sections-more';
import { PAGE_SECTIONS } from './sections-page';

/*
 * The gallery renders every export of the UI package with fixed data, one section per URL
 * (`?section=<id>&mode=light|dark`). `scripts/capture.ts` screenshots each section; the screenshots
 * of version 0.1.x are the baseline the rewritten package must match (ADR-0011).
 */

const params = new URLSearchParams(window.location.search);
const section = params.get('section') ?? 'index';
const mode = (params.get('mode') ?? 'light') as ColorMode;

const noop = () => undefined;

const COLUMNS: BoardColumnData[] = [
  {
    id: 'todo',
    title: 'A fazer',
    cards: [
      { id: 'c1', key: 'TI-12', summary: 'Levantar os servidores de integração', type: 'task', priority: 'high', assignee: { name: 'Ana Souza' } },
      { id: 'c2', key: 'TI-14', summary: 'Corrigir o filtro de projetos quando a lista está vazia e o usuário volta da página anterior', type: 'bug', priority: 'medium' },
    ],
  },
  {
    id: 'doing',
    title: 'Em andamento',
    cards: [{ id: 'c3', key: 'TI-9', summary: 'Tela de deploys', type: 'story', priority: 'low', assignee: { name: 'Bruno Lima' } }],
  },
  { id: 'done', title: 'Concluído', cards: [] },
];

function BoardDemo() {
  const [columns, setColumns] = useState(COLUMNS);
  return <Board columns={columns} onColumnsChange={setColumns} onAddCard={noop} label="Quadro do projeto" />;
}

function ProjectDemo() {
  const [view, setView] = useState('board');
  return (
    <ProjectPage
      spaceLabel="Projetos"
      title="Portal de TI"
      avatar={<Avatar size="medium" appearance="square" name="Portal de TI" />}
      views={[
        { id: 'summary', label: 'Resumo', icon: UI.GlobeIcon, content: <Text>Resumo do projeto.</Text> },
        { id: 'board', label: 'Quadro', icon: UI.BoardIcon, content: <BoardDemo /> },
        { id: 'list', label: 'Lista', icon: UI.ListBulletedIcon, content: <Text>Lista.</Text> },
        { id: 'timeline', label: 'Cronograma', icon: UI.TimelineIcon, content: <Text>Cronograma.</Text> },
      ]}
      selectedViewId={view}
      onViewChange={setView}
      members={[{ name: 'Ana Souza' }, { name: 'Bruno Lima' }, { name: 'Carla Dias' }]}
    />
  );
}

function Shell({ children, sideNav }: { children: ReactNode; sideNav?: ReactNode }) {
  return (
    <AppShell
      systemName="Portal de exemplo"
      systemIcon={{ glyph: 'clasp', color: 'green' }}
      userName="Ana Souza"
      userEmail="ana.souza@exemplo.com.br"
      notificationCount={3}
      onNotifications={noop}
      onCreate={noop}
      onSearch={noop}
      onAppSwitch={noop}
      onSignOut={noop}
      helpHref="#ajuda"
      showSettings
      onSettings={noop}
      sideNav={
        sideNav ?? <>
          <SideNavMenu
            selectedId="home"
            sections={[
              {
                id: 'main',
                items: [
                  { id: 'home', label: 'Início', href: '#home', icon: UI.HomeIcon },
                  { id: 'inbox', label: 'Solicitações', href: '#inbox', icon: UI.InboxIcon },
                ],
              },
            ]}
          />
          <ProjectsMenuItem
            href="#projects"
            onCreate={noop}
            selectedProjectId="p2"
            starred={[{ id: 'p1', name: 'Plataforma', href: '#p1' }]}
            recent={[
              { id: 'p2', name: 'Portal de TI', href: '#p2' },
              { id: 'p3', name: 'Integrações', href: '#p3' },
            ]}
          />
          <SideNavMenu
            sections={[
              {
                id: 'more',
                heading: 'Operação',
                items: [
                  { id: 'deploys', label: 'Deploys', href: '#deploys', icon: UI.DeploymentIcon },
                  {
                    id: 'stack',
                    label: 'Stack',
                    href: '#stack',
                    icon: UI.LayersIcon,
                    children: [
                      { id: 'db', label: 'Bancos de dados', href: '#db', icon: UI.DatabaseIcon },
                      { id: 'dash', label: 'Painéis', href: '#dash', icon: UI.DashboardIcon },
                    ],
                  },
                ],
              },
            ]}
          />
        </>
      }
    >
      {children}
    </AppShell>
  );
}


/* A system organized by resource: each resource groups its areas; the area's views are tabs. */
function AreaNav() {
  return (
    <SideNavMenu
      selectedId="agenda-mine"
      sections={[
        { id: 'main', items: [{ id: 'home', label: 'Início', href: '#home', icon: UI.HomeIcon }] },
        {
          id: 'resources',
          heading: 'Recursos',
          items: [
            {
              id: 'agenda',
              label: 'Agenda',
              href: '#agenda',
              icon: UI.CalendarIcon,
              children: [
                { id: 'agenda-mine', label: 'Minha agenda', href: '#agenda' },
                { id: 'agenda-team', label: 'Equipe', href: '#agenda-equipe' },
                { id: 'agenda-types', label: 'Tipos de atividade', href: '#agenda-tipos', after: <Lozenge>Gestão</Lozenge> },
              ],
            },
            {
              id: 'structure',
              label: 'Estrutura',
              href: '#estrutura',
              icon: UI.MindMapIcon,
              children: [{ id: 'structure-tree', label: 'Hierarquia', href: '#estrutura' }],
            },
          ],
        },
      ]}
    />
  );
}

const DAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
const ACTIVITIES: Record<string, string[]> = { Segunda: ['Visita · Mercado Central', 'Ligação · Padaria Sol'], Quarta: ['Reunião de equipe'], Sexta: ['Visita · Atacado Norte'] };

function AreaDemo({ withModal = false }: { withModal?: boolean }) {
  const [isOpen, setOpen] = useState(withModal);
  return (
    <Shell sideNav={<AreaNav />}>
      <AreaPage
        breadcrumbs={[{ label: 'Agenda', href: '#agenda' }]}
        title="Minha agenda"
        actions={
          <Button appearance="primary" iconBefore={UI.AddIcon}>
            Nova atividade
          </Button>
        }
        tabs={[
          { id: 'calendar', label: 'Calendário', href: '#agenda', icon: UI.CalendarIcon },
          { id: 'list', label: 'Lista', href: '#agenda-lista', icon: UI.ListBulletedIcon },
        ]}
        selectedTabId="calendar"
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: token('space.8') }}>
          {DAYS.map((day) => (
            <div key={day} style={{ background: 'var(--ui-bg-accent-gray-light)', borderRadius: 'var(--ui-radius-12)', padding: token('space.8'), minHeight: 320 }}>
              <Box paddingBlock="space.4" paddingInline="space.4">
                <Heading size="xxsmall" as="h2">
                  {day}
                </Heading>
              </Box>
              <Stack space="space.4">
                {(ACTIVITIES[day] ?? []).map((activity) => (
                  <button
                    key={activity}
                    type="button"
                    onClick={() => setOpen(true)}
                    style={{ textAlign: 'start', font: 'inherit', color: 'inherit', border: 0, cursor: 'pointer', background: 'var(--ui-surface-raised)', boxShadow: 'var(--ui-shadow-raised)', borderRadius: 'var(--ui-radius-8)', padding: token('space.12') }}
                  >
                    <Text>{activity}</Text>
                  </button>
                ))}
              </Stack>
            </div>
          ))}
        </div>
      </AreaPage>
      <Modal
        isOpen={isOpen}
        onClose={() => setOpen(false)}
        title="Visita · Mercado Central"
        header={<Text color="text.muted">Agenda / Atividade</Text>}
        actions={<IconButton icon={UI.ShowMoreHorizontalIcon} label="Mais ações" appearance="subtle" />}
        footer={
          <>
            <Button appearance="subtle" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button appearance="primary">Concluir</Button>
          </>
        }
        width="large"
      >
        <Stack space="space.12">
          <Inline space="space.8" alignBlock="center">
            <Lozenge appearance="inprogress">Agendada</Lozenge>
            <Text color="text.muted">Segunda, 9h às 10h</Text>
          </Inline>
          <Text>Apresentar a linha nova e conferir o estoque do ponto de venda.</Text>
        </Stack>
      </Modal>
    </Shell>
  );
}

function Grid({ children }: { children: ReactNode }) {
  return (
    <Box padding="space.24" style={{ backgroundColor: token('surface') }}>
      <Stack space="space.24">{children}</Stack>
    </Box>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack space="space.8">
      <Text size="small" color="text.faint">
        {label}
      </Text>
      <Inline space="space.16" alignBlock="center" shouldWrap>
        {children}
      </Inline>
    </Stack>
  );
}

// Deprecated aliases (same glyph as their new name) are left out so each glyph shows once.
const STAGE_LABELS = {
  todo: 'A fazer',
  started: 'Iniciado',
  inprogress: 'Em andamento',
  review: 'Em revisão',
  done: 'Concluído',
  canceled: 'Cancelado',
} as const;

const DEPRECATED_ICONS = new Set(['ProjectIcon', 'RepositoryIcon']);
const ICONS = Object.entries(UI)
  .filter(([name]) => name.endsWith('Icon') && !DEPRECATED_ICONS.has(name))
  .sort(([a], [b]) => a.localeCompare(b)) as [string, ComponentType<IconProps>][];

const SECTIONS: Record<string, () => ReactNode> = {
  area: () => <AreaDemo />,
  'area-modal': () => <AreaDemo withModal />,
  record: () => (
    <Shell>
      <RecordDemo />
    </Shell>
  ),
  'shell-minimal': () => (
    <AppShell
      systemName="Portal de exemplo"
      systemIcon={{ glyph: 'clasp', color: 'green' }}
      userName="Ana Souza"
      onSignOut={noop}
      sideNav={<SideNavMenu selectedId="home" sections={[{ id: 'main', items: [{ id: 'home', label: 'Início', href: '#home', icon: UI.HomeIcon }] }]} />}
    >
      <Box padding="space.24">
        <Text color="text.muted">Sistema sem pesquisa, notificações, ajuda nem configurações: a barra de cima mostra só o que funciona.</Text>
      </Box>
    </AppShell>
  ),
  ...FORM_SECTIONS,
  ...MORE_SECTIONS,
  ...PAGE_SECTIONS,
  shell: () => (
    <Shell>
      <ProjectDemo />
    </Shell>
  ),
  'shell-home': () => (
    <Shell>
      <Box padding="space.24">
        <Stack space="space.16">
          <Heading size="large" as="h1">
            Início
          </Heading>
          <Text color="text.muted">Bem-vinda, Ana. Estes são os projetos que você acompanha.</Text>
          <Inline space="space.8" alignBlock="center">
            <Lozenge appearance="inprogress">Em andamento</Lozenge>
            <Lozenge appearance="success">Concluído</Lozenge>
          </Inline>
        </Stack>
      </Box>
    </Shell>
  ),
  buttons: () => (
    <Grid>
      <Row label="Button">
        <Button>Padrão</Button>
        <Button appearance="primary">Primário</Button>
        <Button appearance="subtle">Sutil</Button>
        <Button appearance="warning">Aviso</Button>
        <Button appearance="danger">Perigo</Button>
        <Button appearance="discovery">Novidade</Button>
        <Button isDisabled>Desabilitado</Button>
        <Button isSelected>Selecionado</Button>
      </Row>
      <Row label="Button with icon">
        <Button iconBefore={UI.FilterIcon}>Filtrar</Button>
        <Button iconBefore={UI.LayersIcon}>Agrupar</Button>
        <Button appearance="primary" iconBefore={UI.AddIcon}>
          Criar
        </Button>
        <Button iconAfter={UI.ChevronDownIcon}>Mais</Button>
        <Button spacing="compact">Compacto</Button>
        <Button appearance="primary" spacing="compact">
          Compacto
        </Button>
      </Row>
      <Row label="IconButton">
        <IconButton icon={UI.ShowMoreHorizontalIcon} label="Mais" />
        <IconButton icon={UI.ShowMoreHorizontalIcon} label="Mais" appearance="subtle" />
        <IconButton icon={UI.AddIcon} label="Criar" appearance="primary" />
        <IconButton icon={UI.AddIcon} label="Criar" appearance="subtle" spacing="compact" />
        <IconButton icon={UI.ShareIcon} label="Compartilhar" isDisabled />
        <IconButton icon={UI.StarUnstarredIcon} label="Marcar" appearance="subtle" isSelected />
        <IconButton icon={UI.PersonIcon} label="Pessoa" shape="circle" />
      </Row>
    </Grid>
  ),
  typography: () => (
    <Grid>
      <Stack space="space.12">
        {(['xxlarge', 'xlarge', 'large', 'medium', 'small', 'xsmall', 'xxsmall'] as const).map((size) => (
          <Heading key={size} size={size}>
            Título {size} — Portal de TI
          </Heading>
        ))}
      </Stack>
      <Stack space="space.8">
        {(['large', 'medium', 'small'] as const).map((size) => (
          <Text key={size} size={size}>
            Texto {size}: a plataforma registra cada projeto e cada deploy com rastreabilidade.
          </Text>
        ))}
        <Text weight="medium">Peso médio</Text>
        <Text weight="semibold">Peso seminegrito</Text>
        <Text weight="bold">Peso negrito</Text>
        <Text color="text.muted">Cor sutil</Text>
        <Text color="text.faint">Cor mais sutil</Text>
        <Text color="text.disabled">Cor desabilitada</Text>
        <Text color="text.danger">Cor perigo</Text>
        <Text color="text.success">Cor sucesso</Text>
        <Text color="link">Cor link</Text>
        <Box style={{ width: '240px' }}>
          <Text maxLines={2}>Texto longo que precisa ser cortado em duas linhas para caber no cartão sem quebrar o layout da coluna.</Text>
        </Box>
        <Text as="p">
          Parágrafo com <Text as="strong">destaque</Text> e <Text as="em">ênfase</Text>.
        </Text>
      </Stack>
    </Grid>
  ),
  lozenges: () => (
    <Grid>
      {[false, true].map((isBold) => (
        <Row key={String(isBold)} label={isBold ? 'Lozenge bold' : 'Lozenge'}>
          {(['default', 'inprogress', 'moved', 'new', 'removed', 'success'] as const).map((appearance) => (
            <Lozenge key={appearance} appearance={appearance} isBold={isBold}>
              {appearance}
            </Lozenge>
          ))}
          <Lozenge maxWidth={80}>Texto longo demais para caber</Lozenge>
        </Row>
      ))}
    </Grid>
  ),
  'status-badges': () => (
    <Grid>
      {(['default', 'compact'] as const).map((spacing) => (
        <Row key={spacing} label={spacing === 'default' ? 'StatusBadge' : 'StatusBadge compact'}>
          {STATUS_STAGES.map((stage) => (
            <StatusBadge key={stage} stage={stage} spacing={spacing}>
              {STAGE_LABELS[stage]}
            </StatusBadge>
          ))}
        </Row>
      ))}
      <Row label="StatusBadge icon only">
        {STATUS_STAGES.map((stage) => (
          <StatusBadge key={stage} stage={stage} isIconOnly>
            {STAGE_LABELS[stage]}
          </StatusBadge>
        ))}
        <StatusBadge stage="inprogress" maxWidth={110}>
          Aguardando aprovação do comprador
        </StatusBadge>
      </Row>
    </Grid>
  ),
  avatars: () => (
    <Grid>
      {(['circle', 'square'] as const).map((appearance) => (
        <Row key={appearance} label={`Avatar ${appearance}`}>
          {(['xsmall', 'small', 'medium', 'large', 'xlarge', 'xxlarge'] as const).map((size) => (
            <Avatar key={size} size={size} appearance={appearance} name="Ana Souza" />
          ))}
        </Row>
      ))}
    </Grid>
  ),
  layout: () => (
    <Grid>
      <Row label="Inline space">
        {(['space.4', 'space.8', 'space.16', 'space.24'] as const).map((space) => (
          <Inline key={space} space={space}>
            <Swatch />
            <Swatch />
            <Swatch />
          </Inline>
        ))}
      </Row>
      <Inline spread="space-between" alignBlock="center">
        <Swatch />
        <Swatch tall />
        <Swatch />
      </Inline>
      <Stack space="space.6">
        <Swatch wide />
        <Swatch wide />
      </Stack>
      <Box padding="space.16" paddingBlock="space.8" paddingInline="space.32" style={{ outline: `1px dashed ${token('border')}` }}>
        <Swatch />
      </Box>
    </Grid>
  ),
  html: () => (
    <div style={{ padding: 24 }}>
      <h1>Título h1</h1>
      <h2>Título h2</h2>
      <h3>Título h3</h3>
      <h4>Título h4</h4>
      <h5>Título h5</h5>
      <h6>Título h6</h6>
      <p>
        Parágrafo com <a href="#link">um link</a>, <strong>negrito</strong>, <em>itálico</em>, <small>pequeno</small> e{' '}
        <code>código</code>.
      </p>
      <p>Segundo parágrafo, para medir o espaço entre parágrafos.</p>
      <ul>
        <li>Item de lista</li>
        <li>Outro item</li>
      </ul>
      <ol>
        <li>Primeiro</li>
        <li>Segundo</li>
      </ol>
      <blockquote>Citação curta.</blockquote>
      <pre>bloco de código</pre>
      <hr />
      <table>
        <thead>
          <tr>
            <th>Coluna</th>
            <th>Outra</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Valor</td>
            <td>Valor 2</td>
          </tr>
        </tbody>
      </table>
      <p>
        <input aria-label="Campo" defaultValue="texto" /> <button type="button">Botão nativo</button> <select aria-label="Opção"><option>Opção</option></select>
      </p>
      <dl>
        <dt>Termo</dt>
        <dd>Definição</dd>
      </dl>
    </div>
  ),
  icons: () => (
    <Grid>
      <Inline space="space.16" shouldWrap>
        {ICONS.map(([name, Icon]) => (
          <Stack key={name} space="space.4" alignInline="center">
            <Inline space="space.8" alignBlock="center">
              <Icon label="" color="currentColor" />
              <Icon label="" color={token('icon.muted')} size="small" />
              <Icon label="" color={token('icon.brand')} />
            </Inline>
            <Text size="small" color="text.faint">
              {name.replace(/Icon$/, '')}
            </Text>
          </Stack>
        ))}
      </Inline>
    </Grid>
  ),
  'project-marks': () => (
    <Grid>
      <Inline space="space.16" shouldWrap>
        <Stack space="space.4" alignInline="center">
          <Inline space="space.8" alignBlock="center">
            <ProjectMark size="large" />
            <ProjectMark size="small" />
            <ProjectMark size="xsmall" />
          </Inline>
          <Text size="small" color="text.faint">
            sem ícone
          </Text>
        </Stack>
        {PROJECT_MARK_GLYPHS.map((glyph, index) => {
          const color = PROJECT_MARK_COLORS[index % PROJECT_MARK_COLORS.length]!;
          return (
            <Stack key={glyph} space="space.4" alignInline="center">
              <Inline space="space.8" alignBlock="center">
                <ProjectMark icon={{ glyph, color }} size="large" />
                <ProjectMark icon={{ glyph, color }} size="small" />
                <ProjectMark icon={{ glyph, color }} size="xsmall" />
              </Inline>
              <Text size="small" color="text.faint">
                {glyph}
              </Text>
            </Stack>
          );
        })}
      </Inline>
    </Grid>
  ),
};

function Swatch({ tall, wide }: { tall?: boolean; wide?: boolean }) {
  return (
    <span
      style={{
        display: 'block',
        width: wide ? 240 : 32,
        height: tall ? 48 : 24,
        borderRadius: token('radius.4'),
        backgroundColor: token('bg.accent.blue.light'),
      }}
    />
  );
}

function Index() {
  return (
    <Grid>
      {Object.keys(SECTIONS).map((id) => (
        <a key={id} href={`?section=${id}&mode=${mode}`}>
          {id}
        </a>
      ))}
    </Grid>
  );
}

const render = SECTIONS[section] ?? Index;
const container = document.getElementById('root');
if (!container) throw new Error('Root element not found');
createRoot(container).render(<PlatformProvider defaultColorMode={mode} colorModeStorageKey={null}>{render()}</PlatformProvider>);
// Exposed for the capture script: the list of sections, so it never drifts from this file.
(window as unknown as { __sections: string[] }).__sections = Object.keys(SECTIONS);
