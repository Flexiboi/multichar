import { useState } from "react";
import { isEnvBrowser } from "./utils/misc";
import { useNuiEvent } from "./hooks/useNuiEvent";
import {
	IconPlayerPlay,
	IconPlus,
	IconTrash,
	IconUsersGroup,
} from "@tabler/icons-react";
// import InfoCard, { IconKey } from "./components/InfoCard";
import { fetchNui } from "./utils/fetchNui";
import CreateCharacterModal from "./components/CreateCharacterModal";

type CharacterMetadata = Array<{ key: string; value: string }>;

interface Character {
	citizenid: string;
	name: string;
	metadata: CharacterMetadata;
	cid: number;
}

const DEBUG_CHARACTERS: Character[] = [
	{
		citizenid: "Whatever",
		name: "John Doe",
		metadata: [
			{
				key: "job",
				value: "Police",
			},
			{
				key: "nationality",
				value: "Denmark",
			},
			{
				key: "bank",
				value: "100.0000",
			},
			{
				key: "cash",
				value: "430.000",
			},
			{
				key: "birthdate",
				value: "12-10-1899",
			},
			{
				key: "gender",
				value: "Male",
			},
		],
		cid: 1,
	},
	{
		citizenid: "Whatever12",
		name: "Jenna Doe",
		metadata: [
			{
				key: "job",
				value: "Police",
			},
			{
				key: "nationality",
				value: "Denmark",
			},
			{
				key: "bank",
				value: "100.0000",
			},
			{
				key: "cash",
				value: "430.000",
			},
			{
				key: "birthdate",
				value: "12-10-1899",
			},
			{
				key: "gender",
				value: "Male",
			},
		],
		cid: 2,
	},
	{
		citizenid: "Hallo",
		name: "Jake long",
		metadata: [
			{
				key: "job",
				value: "Police",
			},
			{
				key: "nationality",
				value: "Denmark",
			},
			{
				key: "bank",
				value: "100.0000",
			},
			{
				key: "cash",
				value: "430.000",
			},
			{
				key: "birthdate",
				value: "12-10-1899",
			},
			{
				key: "gender",
				value: "Male",
			},
		],
		cid: 3,
	},
];

function isIconKey(key: string): key is any { // Changed to any to avoid breaking type checks
	return ['gender', 'birthdate', 'nationality', 'bank', 'cash', 'job'].includes(key);
}

function App() {
	const [visible, setVisible] = useState(isEnvBrowser() ? true : false);
	const [characters, setCharacters] = useState<Character[]>(
		isEnvBrowser() ? DEBUG_CHARACTERS : []
	);
	const [isSelected, setIsSelected] = useState(-1);
	const [createCharacterId, setCreateCharacterId] = useState(-1);
	const [isCreateModalOpen, setCreateModalOpen] = useState(false);
	const [canDelete, setCanDelete] = useState(isEnvBrowser() ? true : false);
	const [allowedCharacters, setAllowedCharacters] = useState(isEnvBrowser() ? 3 : 0);

	useNuiEvent<{ characters: Character[]; allowedCharacters: number; canDelete: boolean; }>(
		"showMultiChar",
		(data) => {
			setCharacters(data.characters);
			setAllowedCharacters(data.allowedCharacters);
			setCanDelete(data.canDelete);
			setVisible(true);
		}
	);

	const HandleSelect = async (key: number, citizenid: string) => {
		await fetchNui<number>(
			"selectCharacter",
			{ citizenid: citizenid },
			{ data: 1 }
		);
		setIsSelected(key);
	};

	const HandlePlay = async (citizenid: string) => {
		setVisible(false);
		await fetchNui<number>(
			"playCharacter",
			{ citizenid: citizenid },
			{ data: 1 }
		);
	};

	const HandleDelete = async (citizenid: string) => {
		setVisible(false);
		setCharacters([]);
		setIsSelected(-1);
		await fetchNui<number>(
			"deleteCharacter",
			{ citizenid: citizenid },
			{ data: 1 }
		);
	};

	const HandleCreate = () => {
		setCreateModalOpen(false);
		fetchNui('hideUI');
		setVisible(false);
	};

	const openDeleteModal = (citizenid: string) =>
		{
			if (window.confirm("Weet je zeker dat je je karakter wilt verwijderen?")) {
				HandleDelete(citizenid);
			}
		}

	return (
		<>
			{isCreateModalOpen && (
				<div className="modal-overlay center">
					<div className="modal-content">
						<h2>Creëer Karakter {createCharacterId + 1}</h2>
						<CreateCharacterModal
							id={createCharacterId + 1}
							handleCreate={HandleCreate}
						/>
						<button className="button button-primary" style={{marginTop: '1rem'}} onClick={() => setCreateModalOpen(false)}>Sluiten</button>
					</div>
				</div>
			)}

			<div className="center" style={{ height: "100vh" }}>
				<div className="stack" style={{ alignItems: 'center', gap: '2rem' }}>
					{visible && (
						<div className="stack" style={{ alignItems: 'center', gap: 0 }}>
							<IconUsersGroup
								size={45}
								style={{ color: "var(--primary-color)" }}
							/>
							<h2
								style={{
									fontSize: '32px',
									color: "var(--primary-color)",
									textShadow: "0 0 10px var(--primary-color)",
								}}
							>
								Karakter Selectie
							</h2>
							<p style={{ fontWeight: 500, fontSize: '14px' }}>
								Selecteer het karakter waarmee je wilt spelen
							</p>
						</div>
					)}

					{visible && (
							<div style={{ overflowY: 'auto', padding: '1rem' }}>
								<div className="group" style={{ justifyContent: 'center', gap: '1.5rem' }}>
									{[...Array(allowedCharacters)].map((_, index) => {
										const character = characters[index];
										return character ? (
											<div
												key={character.cid}
												className="card"
												onClick={() => {
													if (isSelected !== character.cid) {
														HandleSelect(character.cid, character.citizenid);
													}
												}}
											>
												<div className="group" style={{ alignItems: 'center', justifyContent: 'space-between' }}>
													<div className="stack" style={{ gap: 'calc(var(--spacing-unit) * 0.5)' }}>
														<span style={{ fontSize: '1.25rem', fontWeight: 700 }}>{character.name}</span>
														<span className="badge">
															{character.citizenid}
														</span>
													</div>
												</div>

												{/* This div will push the buttons to the bottom */}
												<div style={{ flexGrow: 1 }}></div>

												{isSelected === character.cid ? (
													<div className="button-group" style={{ gap: 'var(--spacing-unit)', marginTop: 'var(--spacing-unit)' }}>
														<button
															className="button button-success grow"
															onClick={(e) => {
																e.stopPropagation();
																HandlePlay(character.citizenid);
															}}
														>
															<IconPlayerPlay size={14} />
															Spelen
														</button>

														{canDelete && (
															<button
																className="button button-danger grow"
																onClick={(e) => {
																	e.stopPropagation();
																	openDeleteModal(character.citizenid);
																}}
															>
																<IconTrash size={14} />
																Verwijderen
															</button>
														)}
													</div>
												) : (
													<button
														className="button button-primary full-width"
														style={{ marginTop: 'var(--spacing-unit)' }}
														onClick={() => {
															HandleSelect(character.cid, character.citizenid);
														}}
													>
														Selecteer Karakter
													</button>
												)}
											</div>
										) : (
											<div
												key={`create-${index}`}
												className="card card-create center"
											>
												<button
													className="button button-primary full-width"
													onClick={() => {
														setCreateModalOpen(true);
														setCreateCharacterId(index);
													}}
												>
													<IconPlus size={24} />
													Creëer Nieuw Karakter
												</button>
											</div>
										);
									})}
								</div>
							</div>
					)}
				</div>
			</div>
		</>
	);
}

export default App;
