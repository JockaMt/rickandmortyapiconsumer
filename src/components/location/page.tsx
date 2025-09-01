import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useState, useMemo } from 'react';
import getSingleData from "../../hooks/useCharacter";
import Header from "../header";
import styles from './location.module.css';

type ResidentItemProps = {
    resident: any;
    onNavigate: (url: string) => void;
};

function ResidentItem({ resident, onNavigate }: ResidentItemProps) {
    const path = resident.url ? resident.url.replace(`${import.meta.env.VITE_BASE_URL}/`, '/') : '#';

    return (
        <li className={styles.residentCardWrapper}>
            <a
                className={styles.residentCard}
                href={`${window.location.origin}${path}`}
                onClick={(e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); onNavigate(resident.url); }}
            >
                <img className={styles.residentAvatar} src={resident.image} alt={resident.name} />
                <div className={styles.residentInfo}>
                    <div className={styles.residentName}>{resident.name}</div>
                    <div className={styles.residentMeta}>{resident.species} • {resident.status}</div>
                </div>
            </a>
        </li>
    );
}

export default function LocationPage() {

    const id = window.location.pathname.split("/").pop() || "";
    const { data, isLoading, error } = getSingleData("location", id);

    const [residentQuery, setResidentQuery] = useState('');
    const [debouncedResidentQuery, setDebouncedResidentQuery] = useState('');

    useEffect(() => {
        const t = setTimeout(() => setDebouncedResidentQuery(residentQuery.trim()), 250);
        return () => clearTimeout(t);
    }, [residentQuery]);

    // Batch fetch all residents data
    const residentUrls: string[] = Array.isArray(data?.residents) ? data.residents : [];
    const residentsQuery = useQuery({
        queryKey: ['locationResidents', id],
        queryFn: async () => {
            if (!residentUrls.length) return [];
            const results = await Promise.all(residentUrls.map(async (url) => {
                try {
                    const res = await fetch(url);
                    if (!res.ok) {
                        console.warn('Failed fetching resident', url, res.status);
                        return null;
                    }
                    return res.json();
                } catch (e) {
                    console.warn('Error fetching resident', url, e);
                    return null;
                }
            }));
            const filtered = results.filter(Boolean);
            if (filtered.length !== results.length) console.warn(`Some resident fetches failed for location ${id}`);
            return filtered;
        },
        enabled: residentUrls.length > 0,
        staleTime: 1000 * 60 * 5,
    });

    const residents = residentsQuery.data ?? [];

    const previewResidents = residents.slice(0, 6);
    const createdAt = data?.created ? new Date(data.created).toLocaleString() : '—';

    const filteredResidents = useMemo(() => {
        if (!debouncedResidentQuery) return residents;
        const q = debouncedResidentQuery.toLowerCase();
        return residents.filter((r: any) => (r.name || '').toLowerCase().includes(q));
    }, [residents, debouncedResidentQuery]);

    if (error) {
        return <div>Error loading location data</div>;
    }

    if (isLoading) {
        return <div>Loading location data...</div>;
    }

    const handleBack = () => {
        window.history.back();
    };

    const handleLinks = (url: string) => {
        if (!url) return;
        const path = url.replace(`${import.meta.env.VITE_BASE_URL}/`, '/');
        // full navigation to ensure page loads
        window.location.href = path;
    };


    return (
        <div className="container">
            <Header back={handleBack} />

            <div className={styles.hero}>
                <div className={styles.heroInner}>
                    <h1 className={styles.heroTitle}>{data?.name}</h1>
                    <div className={styles.heroMeta}>Type: {data?.type} • Dimension: {data?.dimension}</div>
                </div>
            </div>

            <div className={styles.locationContainerWide}>
                <aside className={styles.detailsCard}>
                    <div className={styles.detailsHeader}>
                        <h2 className={styles.sectionTitle}>Location details</h2>
                        <button className={styles.copyBtn} onClick={() => navigator.clipboard?.writeText(window.location.href)}>Copiar link</button>
                    </div>

                    <div className={styles.badgesRow}>
                        <span className={styles.badge}>Type: {data?.type || '—'}</span>
                        <span className={styles.badge}>Dimension: {data?.dimension || '—'}</span>
                    </div>

                    <p><strong>Name:</strong> {data?.name}</p>
                    <p><strong>Residents:</strong> {data?.residents?.length ?? 0}</p>

                    <div className={styles.previewLabel}>Preview residents</div>
                    <ul className={styles.previewAvatars}>
                        {previewResidents.length > 0 ? previewResidents.map((r: any) => {
                            const p = r.url ? r.url.replace(`${import.meta.env.VITE_BASE_URL}/`, '/') : '#';
                            return (
                                <li key={r.id || r.url}>
                                    <a href={`${window.location.origin}${p}`} onClick={(e: React.MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); handleLinks(r.url); }} title={r.name}>
                                        <img className={styles.previewAvatar} src={r.image} alt={r.name} />
                                    </a>
                                </li>
                            );
                        }) : <li className={styles.noPreview}>Nenhum residente disponível</li>}
                    </ul>

                    <p className={styles.metaSmall}><strong>Criado em:</strong> {createdAt}</p>
                    {data?.url && (
                        <p className={styles.metaSmall}><a href={data.url} target="_blank" rel="noreferrer">Ver na API</a></p>
                    )}
                </aside>

                <section className={styles.residentsSection}>
                    <div className={styles.residentSearch}> 
                        <input
                            className={styles.residentSearchInput}
                            type="text"
                            placeholder="Search residents by name..."
                            value={residentQuery}
                            onChange={(e) => setResidentQuery(e.target.value)}
                        />
                    </div>

                    {residentsQuery.isLoading ? (
                        <p>Loading residents...</p>
                    ) : (filteredResidents && filteredResidents.length > 0) ? (
                        <ul className={styles.residentGrid}>
                            {filteredResidents.map((resident: any) => (
                                <ResidentItem key={resident.id || resident.url} resident={resident} onNavigate={handleLinks} />
                            ))}
                        </ul>
                    ) : (
                        <p>No residents found.</p>
                    )}
                </section>
            </div>
        </div>
    );
}