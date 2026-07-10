import React from 'react';
import { Box, Group, Text } from '@mantine/core';
import { IconBriefcase, IconBuildingBank, IconCalendarEvent, IconCashBanknote, IconFlag, IconGenderBigender } from '@tabler/icons-react';

export type IconKey = 'gender' | 'birthdate' | 'nationality' | 'bank' | 'cash' | 'job';

interface Props {
  icon: IconKey;
  label: string;
}

const iconMap: Record<IconKey, JSX.Element> = {
  gender: <IconGenderBigender />,
  birthdate: <IconCalendarEvent />,
  nationality: <IconFlag />,
  bank: <IconBuildingBank />,
  cash: <IconCashBanknote />,
  job: <IconBriefcase />
};

const InfoCard: React.FC<Props> = (props) => {
  const icon = iconMap[props.icon];

	return (
		<Box
			style={{
				border: '1px solid var(--border-color)',
				borderRadius: '4px',
				padding: 'var(--spacing-unit)',
				flex: 1,
				minWidth: '120px',
			}}
		>
			<Group gap="xs" style={{ alignItems: 'center' }}>
				<Box style={{ color: 'var(--primary-color)' }}>{icon}</Box>
				<Text size="sm" style={{ color: 'var(--primary-color)' }}>
					{props.label}
				</Text>
			</Group>
		</Box>
	);
};

export default InfoCard;