import getSingleData from "../../hooks/useCharacter";
import Header from "../header";
import styles from './character.module.css';

export default function CharacterPage() {

    const id = window.location.pathname.split("/").pop() || "";
    const { data, isLoading, error } = getSingleData("character", id);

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
        </div>
    );
}