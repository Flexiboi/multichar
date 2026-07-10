import { useState, useEffect } from "react";
import { fetchNui } from "../utils/fetchNui";
import { IconArrowLeft, IconDeviceFloppy, IconRefresh } from "@tabler/icons-react";
import { useConfig } from "../hooks/useConfig"; // This path is now correct

import { nationalities } from "./nationalities";
interface Props {
	id: number;
	handleCreate: () => void;
}

const CreateCharacterModal = ({ id, handleCreate }: Props) => {
	const config = useConfig();
	const [step, setStep] = useState<'gender' | 'nationality' | 'details'>('gender');
	const [characterName, setCharacterName] = useState("");
	const [gender, setGender] = useState<string | null>(null);
	const [birthDate, setBirthDate] = useState("");
	const [nationality, setNationality] = useState("");
	const [isGeneratingName, setIsGeneratingName] = useState(false);
	const [remainingGenerations, setRemainingGenerations] = useState<number | null>(null);

	useEffect(() => {
		if (config) {
			setRemainingGenerations(config.maxNameGenerations);
		}
	}, [config]);

	const handleGenerateName = async () => {
		if (gender && nationality && (remainingGenerations === null || remainingGenerations > 0)) {
			setIsGeneratingName(true);
			setCharacterName("Generating...");
			const result = await fetchNui<{ name: string; remaining: number }>('requestGeneratedName', { gender, nationality });
			console.log('[flex_multichar] NUI result received:', result);
			setCharacterName(result.name);
			setRemainingGenerations(result.remaining);
			setIsGeneratingName(false);
		} else {
			console.log('[flex_multichar] Conditions not met, name generation skipped.');
		}
	};

	useEffect(() => {
		// Automatically generate a name when gender and nationality are first selected.
		if (step === 'details' && characterName === "") {
			handleGenerateName();
		}
	}, [gender, nationality, step]);

	const handleCreateCharacter = async (e: React.FormEvent) => {
		e.preventDefault();
		await fetchNui(
			"submitCharacterData",
			{
				cid: id,
				character: {
					name: characterName,
					birthdate: birthDate,
					nationality: nationality,
					gender: gender
				}
			},
			{ data: "ok" }
		);
		handleCreate();
	};

	const handleGenderSelect = (selectedGender: string) => {
		setGender(selectedGender);
		fetchNui('previewCreate', { gender: selectedGender }); // Keep previewing the ped
		setStep('nationality');
	};

	const handleNationalitySubmit = (e: React.FormEvent) => {
		e.preventDefault();
		// The useEffect for name generation will trigger now
		setStep('details');
	};

	const handleBack = () => {
		if (step === 'details') {
			setStep('nationality');
		} else if (step === 'nationality') {
			setStep('gender');
			setGender(null);
		}
	};

	return (
		<form onSubmit={handleCreateCharacter}>
			{step === 'gender' && (
				<div className="stack" style={{ gap: "var(--spacing-unit)" }}>
					<div className="input-group">
						<label>Geslacht</label>
						<div className="gender-selection">
							<button type="button" className="gender-button" onClick={() => handleGenderSelect('Male')}>
								Man
							</button>
							<button type="button" className="gender-button" onClick={() => handleGenderSelect('Female')}>
								Vrouw
							</button>
						</div>
					</div>
				</div>
			)}
			{step === 'nationality' && (
				<div className="stack" style={{ gap: "var(--spacing-unit)" }}>
					<div className="input-group">
						<label htmlFor="nationality">Nationaliteit</label>
						<select id="nationality" className="input" value={nationality} onChange={(e) => setNationality(e.target.value)} required autoFocus>
							<option value="" disabled>Selecteer een nationaliteit...</option>
							{nationalities.map((nat) => (
								<option key={nat.value} value={nat.value}>{nat.label}</option>
							))}
						</select>
					</div>
					<div className="group" style={{ gap: 'var(--spacing-unit)', marginTop: '1rem' }}>
						<button type="button" className="button button-danger grow" onClick={handleBack}>
							<IconArrowLeft size={18} /> Terug
						</button>
						<button type="button" className="button button-primary grow" onClick={handleNationalitySubmit} disabled={!nationality}>Volgende</button>
					</div>
				</div>
			)}
			{step === 'details' && (
				<div className="stack" style={{ gap: "var(--spacing-unit)" }}>
					<div className="generated-name-display">
						<label>Character Name</label>
						<div className="group" style={{ alignItems: 'center' }}>
							<span style={{ flexGrow: 1 }}>{characterName}</span>
							<button
								type="button"
								className="button"
								onClick={handleGenerateName}
								disabled={isGeneratingName || remainingGenerations === 0} style={{ padding: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
							>
								{remainingGenerations !== null && remainingGenerations > 0 && <span className="generation-count">{remainingGenerations}</span>}
								<IconRefresh size={18} className={isGeneratingName ? 'animate-spin' : ''} />
							</button>
						</div>
					</div>
					<div className="input-group">
						<label htmlFor="birthdate">Geboortedatum</label>
						<input
							id="birthdate"
							type="date"
							className="input"
							value={birthDate}
							onChange={(e) => setBirthDate(e.target.value)}
							required
						/>
					</div>
					<div className="group" style={{ gap: 'var(--spacing-unit)', marginTop: '1rem' }}>
						<button type="button" className="button button-danger grow" onClick={handleBack}>
							<IconArrowLeft size={18} /> Terug
						</button>
						<button type="submit" className="button button-success grow" disabled={isGeneratingName || !birthDate || !characterName}>
							<IconDeviceFloppy size={18} /> Karakter Creëren
						</button>
					</div>
				</div>
			)}
			<style>{`
				select.input option {
					background-color: #222; /* Or your form's background color */
					color: #fff; /* A readable text color */
				}
				.generation-count {
					background-color: rgba(0, 0, 0, 0.5);
					border-radius: 50%;
					width: 20px;
					height: 20px;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 0.8rem;
					font-weight: bold;
					color: #fff;
				}
			`}</style>
		</form>
	);
};

export default CreateCharacterModal;