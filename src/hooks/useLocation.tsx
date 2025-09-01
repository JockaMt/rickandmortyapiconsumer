import { useQuery } from "@tanstack/react-query";

export default function getLocation(id: string) {
    const url = `${import.meta.env.VITE_BASE_URL}/location/${id}`;
    const location = useQuery({
        queryKey: ['location', id],
        queryFn: async () => {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Network response was not ok');
            return response.json();
        },
        enabled: !!id,
        staleTime: 1000 * 60 * 5,
    });
  return location;
};
