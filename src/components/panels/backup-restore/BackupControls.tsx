import { useCallback, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { ConfirmationModal } from '../../reusable/ConfirmationModal';
import './BackupControls.css';

interface Props {
	exportJson(): Promise<string>;
	importJson(json: string): Promise<void>;
	clearWheel(): Promise<void>;
	clearAllWheels(): Promise<void>;
	readOnly?: boolean;
}

export function BackupControls({ exportJson, importJson, clearWheel, clearAllWheels, readOnly = false }: Props) {
	const fileRef = useRef<HTMLInputElement>(null);
	const [status, setStatus] = useState<string | null>(null);
	const [filePendingImport, setFilePendingImport] = useState<File | null>(null);
	const [isClearWheelModalOpen, setIsClearWheelModalOpen] = useState(false);
	const [isClearAllWheelsModalOpen, setIsClearAllWheelsModalOpen] = useState(false);

	const onExport = useCallback(async (): Promise<void> => {
		setStatus(null);
		try {
			const json = await exportJson();
			const blob = new Blob([json], { type: 'application/json' });
			const url = URL.createObjectURL(blob);
			const anchor = document.createElement('a');
			anchor.href = url;
			anchor.download = `activity-wheel-${new Date().toISOString().slice(0, 10)}.json`;
			anchor.click();
			URL.revokeObjectURL(url);
			setStatus('Backup downloaded.');
		}
		catch (error) {
			setStatus(error instanceof Error ? error.message : String(error));
		}
	}, [exportJson]);

	const onFileSelected = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
		const file = event.target.files?.[0];
		event.target.value = '';
		if (file) setFilePendingImport(file);
	}, []);

	const importFile = useCallback(
		async (file: File): Promise<void> => {
			try {
				const text = await file.text();
				await importJson(text);
				setStatus(`Imported "${file.name}".`);
			}
			catch (error) {
				setStatus(error instanceof Error ? error.message : String(error));
			}
		},
		[importJson],
	);

	const onClearWheel = useCallback(async (): Promise<void> => {
		try {
			await clearWheel();
			setStatus('Wheel cleared.');
		}
		catch (error) {
			setStatus(error instanceof Error ? error.message : String(error));
		}
	}, [clearWheel]);

	const onClearAllWheels = useCallback(async (): Promise<void> => {
		try {
			await clearAllWheels();
			setStatus('All wheels deleted. Starting fresh.');
		}
		catch (error) {
			setStatus(error instanceof Error ? error.message : String(error));
		}
	}, [clearAllWheels]);

	return (
		<div className="backup">
			<p className="backup-help">
				{readOnly ? (
					"This is a shared wheel, so you can export it to JSON, but you can't import, wipe, or overwrite it."
				) : (
					'Export all of your wheels to a JSON file, or import a JSON file that replaces all wheels with its contents.'
				)}
			</p>
			<div className="backup-actions">
				<button type="button" className="btn btn-secondary" onClick={() => void onExport()}>
					Export JSON
				</button>
				{!readOnly && (
					<>
						<button
							type="button"
							className="btn btn-secondary"
							onClick={() => fileRef.current?.click()}
						>
							Import JSON
						</button>
						<input
							ref={fileRef}
							type="file"
							accept="application/json"
							className="visually-hidden"
							onChange={onFileSelected}
						/>
						<button type="button" className="btn btn-danger" onClick={() => setIsClearWheelModalOpen(true)}>
							Clear wheel
						</button>
						<button type="button" className="btn btn-danger" onClick={() => setIsClearAllWheelsModalOpen(true)}>
							Clear all wheels
						</button>
					</>
				)}
			</div>
			{status && <p className="backup-status" role="status">{status}</p>}
			{filePendingImport && (
				<ConfirmationModal
					title="Replace all wheels?"
					message="All existing wheels will be deleted and replaced with the wheels in this file. This cannot be undone."
					confirmButtonLabel="Import"
					confirmationPhrase="replace all wheels"
					onConfirm={() => void importFile(filePendingImport)}
					onClose={() => setFilePendingImport(null)}
				/>
			)}
			{isClearWheelModalOpen && (
				<ConfirmationModal
					title="Clear wheel?"
					message="All activities and tags in this wheel will be deleted. This cannot be undone."
					confirmButtonLabel="Clear wheel"
					confirmationPhrase="delete all activities"
					onConfirm={() => void onClearWheel()}
					onClose={() => setIsClearWheelModalOpen(false)}
				/>
			)}
			{isClearAllWheelsModalOpen && (
				<ConfirmationModal
					title="Clear all wheels?"
					message="All wheels and their activities will be deleted, leaving one blank wheel. This cannot be undone."
					confirmButtonLabel="Clear all wheels"
					confirmationPhrase="delete all wheels"
					onConfirm={() => void onClearAllWheels()}
					onClose={() => setIsClearAllWheelsModalOpen(false)}
				/>
			)}
		</div>
	);
}
