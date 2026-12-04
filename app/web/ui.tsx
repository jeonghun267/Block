import { Icon } from "../shared/icons";

export function Logo({ large = false }: { large?: boolean }) {
  return <div className={large ? "logo large" : "logo"}><span>BT</span>{!large && <strong>BlockTrade</strong>}</div>;
}

export function Check({ checked }: { checked: boolean }) { return <i aria-hidden="true" className={checked ? "check checked" : "check"}>{checked && <Icon name="check" size={13} />}</i>; }

export function PageTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) {
  return <header className="page-title"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</header>;
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (value: boolean) => void; label: string }) { return <button type="button" aria-label={label} aria-pressed={value} className={value ? "toggle on" : "toggle"} onClick={() => onChange(!value)}><i /></button>; }

export function Toast({ message }: { message: string }) { return <div className="toast" role="status"><span>완료</span>{message}</div>; }
