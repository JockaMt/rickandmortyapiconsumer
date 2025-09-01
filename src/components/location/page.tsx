import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from 'react';
import getSingleData from "../../hooks/useCharacter";
import Header from "../header";
import styles from './location.module.css';

type ResidentItemProps = {
    url: string;
    onNavigate: (url: string) => void;
    filter?: string;
};

function ResidentItem({ url, onNavigate, filter }: ResidentItemProps) {
    const residentId = url.split('/').pop() || "";

    const { data, isLoading, isError } = useQuery({
        queryKey: ["resident", residentId],
        queryFn: async () => {
            const res = await fetch(`${import.meta.env.VITE_BASE_URL}/character/${residentId}`);
            if (!res.ok) throw new Error('Failed to fetch resident');
            return res.json();
        },
        enabled: !!residentId,
        staleTime: 1000 * 60 * 5,
    });

    if (isLoading) return <li><span>Loading...</span></li>;
    if (isError || !data) return <li><span>Failed to load</span></li>;

    // filter by name (client-side after fetching resident data)
    if (filter) {
        const name = (data.name || '').toLowerCase();
        if (!name.includes(filter.toLowerCase())) return null;
    }

    const path = url.replace(`${import.meta.env.VITE_BASE_URL}/`, '/');

    return (
        <li>
            <a
                className={styles.characterLink}
                href={`${window.location.origin}${path}`}
                onClick={(e) => { e.preventDefault(); onNavigate(url); }}
                style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
            >
                <img
                    src={data.image}
                    alt={data.name}
                    style={{ width: 40, height: 40, borderRadius: '50%', marginRight: 8 }}
                />
                {data.name}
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
            <div className={styles.locationContainer}>
                <div className={styles.locationDetails}>
                    <h1 className={styles.locationName}>{data?.name}</h1>
                    <p>Type: {data?.type}</p>
                    <p>Dimension: {data?.dimension}</p>
                </div>
                <div>
                    <div className={styles.residentSearch}>
                        <p>Residents:</p>
                        <input
                            className={styles.residentSearchInput}
                            type="text"
                            placeholder="Search residents..."
                            value={residentQuery}
                            onChange={(e) => setResidentQuery(e.target.value)}
                        />
                    </div>
                    {Array.isArray(data?.residents) && data?.residents.length > 0 ? (
                        <ul className={styles.residentList}>
                            {data?.residents.map((residentUrl: string) => (
                                <ResidentItem key={residentUrl} url={residentUrl} onNavigate={handleLinks} filter={debouncedResidentQuery} />
                            ))}
                        </ul>
                    ) : (
                        <p>No residents found.</p>
                    )}
                </div>
            </div>
        </div>
    );
}