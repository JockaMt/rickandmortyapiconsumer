import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState, useMemo } from 'react';
import getSingleData from "../../hooks/useCharacter";
import Header from "../header";
import styles from './episode.module.css';

type CharacterItemProps = {
    character: any;
    onNavigate: (url: string) => void;
};

function CharacterItem({ character, onNavigate }: CharacterItemProps) {
    const path = character.url ? character.url.replace(`${import.meta.env.VITE_BASE_URL}/`, '/') : '#';
    return (
        <li className={styles.charCardWrapper}>
            <a
                className={styles.charCard}
                href={`${window.location.origin}${path}`}
                onClick={(e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); onNavigate(character.url); }}
            >
                <img className={styles.charAvatar} src={character.image} alt={character.name} />
                <div className={styles.charInfo}>
                    <div className={styles.charName}>{character.name}</div>
                    <div className={styles.charMeta}>{character.species} • {character.status}</div>
                </div>
            </a>
        </li>
    );
}

export default function EpisodePage() {
    const id = window.location.pathname.split("/").pop() || "";
    const { data, isLoading, error } = getSingleData("episode", id);

    const [charQuery, setCharQuery] = useState('');
    const [debouncedCharQuery, setDebouncedCharQuery] = useState('');

    useEffect(() => {
        const t = setTimeout(() => setDebouncedCharQuery(charQuery.trim()), 250);
        return () => clearTimeout(t);
    }, [charQuery]);

    const charUrls: string[] = Array.isArray(data?.characters) ? data.characters : [];
    const charsQuery = useQuery({
        queryKey: ['episodeCharacters', id],
        queryFn: async () => {
            if (!charUrls.length) return [];
            const results = await Promise.all(charUrls.map(async (url) => {
                try {
                    const res = await fetch(url);
                    if (!res.ok) return null;
                    return res.json();
                } catch (e) {
                    console.warn('Error fetching character', url, e);
                    return null;
                }
            }));
            return results.filter(Boolean);
        },
        enabled: charUrls.length > 0,
        staleTime: 1000 * 60 * 5,
    });

    const chars = charsQuery.data ?? [];
    const previewChars = chars.slice(0, 6);

    const filteredChars = useMemo(() => {
        if (!debouncedCharQuery) return chars;
        const q = debouncedCharQuery.toLowerCase();
        return chars.filter((c: any) => (c.name || '').toLowerCase().includes(q));
    }, [chars, debouncedCharQuery]);

    if (error) return <div>Error loading episode data</div>;
    if (isLoading) return <div>Loading episode data...</div>;

    const handleBack = () => window.history.back();

    const handleLinks = (url?: string) => {
        if (!url) return;
        const path = url.replace(`${import.meta.env.VITE_BASE_URL}/`, '/');
        window.location.href = path;
    };

    const createdAt = data?.created ? new Date(data.created).toLocaleString() : '—';

    return (
        <div className="container">
            <Header back={handleBack} />

            <div
                className={styles.hero}
                style={{
                    backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.36), rgba(0,0,0,0.12)), url(${previewChars[0]?.image || '/src/assets/bg.jpg'})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                <div className={styles.heroInner}>
                    <h1 className={styles.heroTitle}>{data?.name}</h1>
                    <div className={styles.heroMeta}>Air date: {data?.air_date} • Code: {data?.episode}</div>
                </div>
            </div>

            <div className={styles.episodeContainer}>
                <aside className={styles.detailsCard}>
                    <div className={styles.detailsHeader}>
                        <h2 className={styles.sectionTitle}>Episode details</h2>
                        <button className={styles.copyBtn} onClick={() => navigator.clipboard?.writeText(window.location.href)}>Copiar link</button>
                    </div>

                    <div className={styles.badgesRow}>
                        <span className={styles.badge}>Episode: {data?.episode}</span>
                        <span className={styles.badge}>Air: {data?.air_date}</span>
                    </div>

                    <p><strong>Name:</strong> {data?.name}</p>
                    <p className={styles.metaSmall}><strong>Created:</strong> {createdAt}</p>

                    <div className={styles.previewLabel}>Preview characters</div>
                    <ul className={styles.previewAvatars}>
                        {previewChars.length > 0 ? previewChars.map((c: any) => {
                            const p = c.url ? c.url.replace(`${import.meta.env.VITE_BASE_URL}/`, '/') : '#';
                            return (
                                <li key={c.id || c.url}>
                                    <a href={`${window.location.origin}${p}`} onClick={(e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); handleLinks(c.url); }} title={c.name}>
                                        <img className={styles.previewAvatar} src={c.image} alt={c.name} />
                                    </a>
                                </li>
                            );
                        }) : <li className={styles.noPreview}>Nenhum personagem disponível</li>}
                    </ul>

                    {data?.url && (
                        <p className={styles.metaSmall}><a href={data.url} target="_blank" rel="noreferrer">Ver na API</a></p>
                    )}
                </aside>

                <section className={styles.charactersSection}>
                    <div className={styles.characterSearch}>
                        <input className={styles.characterSearchInput} value={charQuery} onChange={(e) => setCharQuery(e.target.value)} placeholder="Search characters by name..." />
                    </div>

                    {charsQuery.isLoading ? (
                        <p>Loading characters...</p>
                    ) : (filteredChars && filteredChars.length > 0) ? (
                        <ul className={styles.characterGrid}>
                            {filteredChars.map((ch: any) => (
                                <CharacterItem key={ch.id || ch.url} character={ch} onNavigate={handleLinks} />
                            ))}
                        </ul>
                    ) : (
                        <p>No characters found.</p>
                    )}
                </section>
            </div>
        </div>
    );
}
