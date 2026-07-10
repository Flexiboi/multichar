import { useState, useEffect } from "react";
import { fetchNui } from "../utils/fetchNui";

let configCache: any = null;

export const useConfig = () => {
	const [config, setConfig] = useState(configCache);

	useEffect(() => {
		if (!configCache) {
			fetchNui<any>('getConfig').then(setConfig);
		}
	}, []);

	return config || {};
};