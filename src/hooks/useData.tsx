import { useQuery } from "@tanstack/react-query";

type filter = {
    key: string
    value: string
}

type endpoint = {
    query: string
    page?: number
    filter?: filter[]
}


const characters = async (endpoint: endpoint) => {
    let baseUrl = `${import.meta.env.VITE_BASE_URL}/${endpoint.query}/`;
    if (endpoint.page) { baseUrl += `?page=${endpoint.page}` } else { baseUrl += `?page=1` };
    if (endpoint.filter) {
        endpoint.filter.forEach((f) => {
            baseUrl += `&${f.key}=${f.value}`
        })
    }
    const char = await fetch(baseUrl, {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    })
    return char.json()
}

const location = async (endpoint: endpoint) => {
    let baseUrl = `${import.meta.env.VITE_BASE_URL}/${endpoint.query}/`;
    if (endpoint.page) { baseUrl += `?page=${endpoint.page}` } else { baseUrl += `?page=1` };
    const loc = await fetch(baseUrl, {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    })
    return loc.json()
}

const episode = async (endpoint: endpoint) => {
    let baseUrl = `${import.meta.env.VITE_BASE_URL}/${endpoint.query}/`;
    if (endpoint.page) { baseUrl += `?page=${endpoint.page}` } else { baseUrl += `?page=1` };
    const epi = await fetch(baseUrl, {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        }
    })
    return epi.json()
}

export function getCharacters(endpoint: endpoint, route: string) {
    switch (route) {
        case 'location':
            return useQuery({
                queryKey: [endpoint],
                queryFn: () => location(endpoint),
                enabled: true,
                staleTime: 1000 * 60 * 5,
            })
        case 'episode':
            return useQuery({
                queryKey: [endpoint],
                queryFn: () => episode(endpoint),
                enabled: true,
                staleTime: 1000 * 60 * 5,
            })
        default:
            return useQuery({
                queryKey: [endpoint],
                queryFn: () => characters(endpoint),
                enabled: true,
                staleTime: 1000 * 60 * 5,
            })
    }

}