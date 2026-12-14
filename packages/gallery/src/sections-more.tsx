import {
  Button,
  Card,
  DateTimePicker,
  Field,
  Form,
  FormFooter,
  Inline,
  RadioGroup,
  SectionMessage,
  StandalonePage,
  Stack,
  Textfield,
  token,
  useConfirm,
} from '@solidvs/ui';
import { useState, type ReactNode } from 'react';

/* Sections of the components added for the migration of the portals: radio, date and time, the
 * confirmation dialog and the page outside the shell. */

function Surface({ children }: { children: ReactNode }) {
  return <div style={{ backgroundColor: token('surface'), minHeight: '100vh', boxSizing: 'border-box', padding: token('space.24') }}>{children}</div>;
}

function ChoicesDemo() {
  const [kind, setKind] = useState('ad');
  const [closing, setClosing] = useState('2026-12-18T17:30');
  const [empty, setEmpty] = useState('');
  const confirm = useConfirm();
  const [result, setResult] = useState('');
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: token('space.24'), alignItems: 'start' }}>
      <Form onSubmit={() => undefined}>
        <Card title="Nova conta" footer={<FormFooter>{<Button appearance="primary" type="submit">Criar</Button>}</FormFooter>}>
          <Stack space="space.16">
            <RadioGroup
              label="Tipo de conta"
              isRequired
              value={kind}
              onChange={setKind}
              options={[
                { value: 'ad', label: 'Conta do AD', description: 'Nome, e-mail e departamento vêm do AD.' },
                { value: 'local', label: 'Conta local', description: 'Para quem não tem conta no AD.' },
                { value: 'convite', label: 'Convite por e-mail', isDisabled: true, description: 'Indisponível: e-mail não configurado.' },
              ]}
            />
            <Field label="Encerramento" width="medium" helperMessage="Horário de Brasília.">
              <DateTimePicker value={closing} onChange={setClosing} minDate="2026-12-10" />
            </Field>
            <Field label="Sem valor" width="medium" isRequired>
              <DateTimePicker value={empty} onChange={setEmpty} />
            </Field>
            <RadioGroup label="Frete" isInline value="cif" onChange={() => undefined} options={[{ value: 'cif', label: 'CIF' }, { value: 'fob', label: 'FOB' }]} />
            <RadioGroup label="Inválido" value="" onChange={() => undefined} errorMessage="Escolha uma opção." options={[{ value: 'a', label: 'Uma' }, { value: 'b', label: 'Outra' }]} />
          </Stack>
        </Card>
      </Form>
      <Card title="Confirmação">
        <Stack space="space.16">
          <Inline space="space.8">
            <Button
              appearance="danger"
              onClick={async () => setResult((await confirm({ title: 'Remover a ligação?', description: 'A transportadora deixa de ver as notas desta ligação.', confirmLabel: 'Remover', appearance: 'danger' })) ? 'removida' : 'mantida')}
            >
              Remover ligação
            </Button>
            <Button onClick={async () => setResult((await confirm({ title: 'Enviar os convites?', description: 'Cada fornecedor recebe um link por e-mail.', confirmLabel: 'Enviar' })) ? 'enviados' : 'cancelado')}>
              Enviar convites
            </Button>
          </Inline>
          {result !== '' && <SectionMessage appearance="information">Resultado: {result}</SectionMessage>}
        </Stack>
      </Card>
    </div>
  );
}

function StandaloneDemo() {
  return (
    <StandalonePage
      systemName="Portal de exemplo"
      title="Sem acesso"
      description="Sua conta ainda não tem acesso a este sistema."
      headerActions={<Button appearance="subtle">Sair</Button>}
    >
      <SectionMessage appearance="information" title="Como pedir acesso">
        Abra um chamado no TI informando o sistema e o seu departamento.
      </SectionMessage>
      <Field label="Usuário">
        <Textfield value="ana.souza" readOnly />
      </Field>
      <Button appearance="primary">Entrar de novo</Button>
    </StandalonePage>
  );
}

export const MORE_SECTIONS: Record<string, () => ReactNode> = {
  choices: () => (
    <Surface>
      <ChoicesDemo />
    </Surface>
  ),
  standalone: () => <StandaloneDemo />,
};
