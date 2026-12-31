import { Link, Section } from 'react-email';
import { Action, C, EmailLayout, Line, Panel, Paragraph } from './Layout';

/** A short notice: a new order or message for the shop, or a receipt for the customer. */
export function NoticeEmail({
  title,
  lines,
  text,
  link,
  linkLabel,
}: {
  title: string;
  lines: [string, string][];
  /** Longer text, such as a job description, shown below the details. */
  text?: string;
  link?: string;
  linkLabel?: string;
}) {
  return (
    <EmailLayout preview={title} title={title}>
      <Panel>
        {lines.map(([label, value]) => (
          <Line key={label} label={label} value={value} />
        ))}
      </Panel>
      {text
        ?.split(/\n+/)
        .filter(Boolean)
        .map((line, index) => {
          const link = /^(.+?): (https:\/\/\S+)$/.exec(line);
          return (
            <Paragraph key={index}>
              {link ? (
                <Link href={link[2]} style={{ color: C.neon }}>
                  {link[1]}
                </Link>
              ) : (
                line
              )}
            </Paragraph>
          );
        })}
      {link && (
        <Section style={{ margin: '0 0 16px' }}>
          <Action href={link}>{linkLabel ?? 'Open'}</Action>
        </Section>
      )}
    </EmailLayout>
  );
}
