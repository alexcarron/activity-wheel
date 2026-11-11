import { useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronIcon } from '../../svg-icons/ChevronIcon';
import './SettingsSection.css';

interface Props {
	readonly title: string;
	readonly isCollapsible?: boolean;
	readonly children: ReactNode;
}

export function SettingsSection({ title, isCollapsible = false, children }: Props) {
	const [isCollapsed, setIsCollapsed] = useState(isCollapsible);

	if (!isCollapsible) {
		return (
			<section className="settings-section">
				<h3 className="settings-section-title">{title}</h3>
				<div className="settings-section-body">{children}</div>
			</section>
		);
	}

	return (
		<section className="settings-section">
			<button
				type="button"
				className="settings-section-toggle"
				aria-expanded={!isCollapsed}
				onClick={() => setIsCollapsed((wasCollapsed) => !wasCollapsed)}
			>
				<h3 className="settings-section-title">{title}</h3>
				<span className={`settings-section-chevron${isCollapsed ? '' : ' is-expanded'}`}>
					<ChevronIcon />
				</span>
			</button>
			{!isCollapsed && <div className="settings-section-body">{children}</div>}
		</section>
	);
}
