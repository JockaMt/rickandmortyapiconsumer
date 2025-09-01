import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useMemo } from 'react';
import getSingleData from "../../hooks/useCharacter";
import Header from "../header";
import styles from './character.module.css';

export default function CharacterPage() {

    const id = window.location.pathname.split("/").pop() || "";
    const { data, isLoading, error } = getSingleData("character", id);

    // episodes UI state (filter + pagination)
    const [episodesFilter, setEpisodesFilter] = useState('');
    const [debouncedEpisodesFilter, setDebouncedEpisodesFilter] = useState('');
    const [episodesPage, setEpisodesPage] = useState(1);
    const episodesPerPage = 6;

    useEffect(() => {
        const t = setTimeout(() => setDebouncedEpisodesFilter(episodesFilter.trim()), 300);
        return () => clearTimeout(t);
    }, [episodesFilter]);

    // fetch episodes data (batch) - call hook early to keep hooks order stable
    const episodeUrlsEarly: string[] = Array.isArray(data?.episode) ? data.episode : [];
    const episodesQuery = useQuery({
        queryKey: ['characterEpisodes', id],
        queryFn: async () => {
            if (!episodeUrlsEarly.length) return [];
            const results = await Promise.all(episodeUrlsEarly.map(async (url) => {
                try {
                    const res = await fetch(url);
                    if (!res.ok) return null;
                    return res.json();
                } catch (e) {
                    console.warn('Error fetching episode', url, e);
                    return null;
                }
            }));
            return results.filter(Boolean);
        },
        enabled: episodeUrlsEarly.length > 0,
        staleTime: 1000 * 60 * 5,
    });

    // derived lists: filter + pagination (client-side)
    const episodesAll = episodesQuery.data ?? [];
    const filteredEpisodes = useMemo(() => {
        if (!debouncedEpisodesFilter) return episodesAll;
        const q = debouncedEpisodesFilter.toLowerCase();
        return episodesAll.filter((ep: any) => (ep.name || '').toLowerCase().includes(q));
    }, [episodesAll, debouncedEpisodesFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredEpisodes.length / episodesPerPage));
    useEffect(() => { if (episodesPage > totalPages) setEpisodesPage(1); }, [totalPages]);
    const paginatedEpisodes = useMemo(() => {
        const start = (episodesPage - 1) * episodesPerPage;
        return filteredEpisodes.slice(start, start + episodesPerPage);
    }, [filteredEpisodes, episodesPage]);

    if (error) {
        return <div>Error loading character data</div>;
    }

    if (isLoading) {
        return <div>Loading character data...</div>;
    }

    const handleBack = () => {
        window.history.back();
    };

    const handleLinks = (url?: string) => {
        if (!url) return;
        const path = url.replace(`${import.meta.env.VITE_BASE_URL}/`, '/');
        // Use full navigation to ensure the app loads the new page
        window.location.href = path;
    };

    const originUrl = data?.origin?.url;
    const locationUrl = data?.location?.url;
    const originHref = originUrl ? originUrl.replace(`${import.meta.env.VITE_BASE_URL}/`, '/') : '#';
    const locationHref = locationUrl ? locationUrl.replace(`${import.meta.env.VITE_BASE_URL}/`, '/') : '#';

    return (
        <div className="container">
            <Header back={handleBack} />
            <h1 className={styles.characterName}>{data?.name}</h1>
            <div className={styles.characterContainer}>
                <img className={styles.characterImage} src={data?.image} alt={data?.name} />
                <div className={styles.characterDetails}>
                    <p>Status: {data?.status}</p>
                    <p>Species: {data?.species}</p>
                    <p>Gender: {data?.gender}</p>
                    <p>
                        Origin: <a
                            className={styles.characterLink}
                            href={originHref}
                            onClick={(e) => { e.preventDefault(); handleLinks(originUrl); }}
                        >{data?.origin?.name}</a>
                    </p>
                    <p>
                        Location: <a
                            className={styles.characterLink}
                            href={locationHref}
                            onClick={(e) => { e.preventDefault(); handleLinks(locationUrl); }}
                        >{data?.location?.name}</a>
                    </p>
                </div>
            </div>
            <div className={styles.episodesSection}>
                <div className={styles.episodesHeader}>
                    <h3>Episodes</h3>
                    <div className={styles.episodesFilterRow}>
                        <input className={styles.episodesFilterInput} placeholder="Filter episodes by name" value={episodesFilter} onChange={(e) => setEpisodesFilter(e.target.value)} />
                        <div className={styles.episodesFilterCount}>{filteredEpisodes.length} result(s)</div>
                    </div>
                </div>

                {episodesQuery.isLoading ? (
                    <div style={{ marginTop: 12 }}>Loading episodes...</div>
                ) : (filteredEpisodes && filteredEpisodes.length > 0) ? (
                    <>
                        <ul className={styles.episodeList}>
                            {paginatedEpisodes.map((ep: any) => (
                                <li key={ep.id} className={styles.episodeItem}>
                                    <a href={ep.url?.replace(`${import.meta.env.VITE_BASE_URL}/`, '/')}
                                       onClick={(e) => { e.preventDefault(); handleLinks(ep.url); }}
                                    >
                                        <strong>{ep.episode}</strong> — {ep.name} <span className={styles.episodeDate}>({ep.air_date})</span>
                                    </a>
                                </li>
                            ))}
                        </ul>

                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center', marginTop: 12 }}>
                            <button disabled={episodesPage === 1} onClick={() => setEpisodesPage(1)}>First</button>
                            <button disabled={episodesPage === 1} onClick={() => setEpisodesPage(old => Math.max(1, old - 1))}>Prev</button>
                            <span>Page {episodesPage} / {totalPages}</span>
                            <button disabled={episodesPage === totalPages} onClick={() => setEpisodesPage(old => Math.min(totalPages, old + 1))}>Next</button>
                            <button disabled={episodesPage === totalPages} onClick={() => setEpisodesPage(totalPages)}>Last</button>
                        </div>
                    </>
                ) : (
                    <div style={{ marginTop: 12 }}>No episodes found.</div>
                )}
            </div>
        </div>
    );
}