import { useState } from 'react';
import './App.css'
import { getCharacters } from './hooks/useData';
import Header from './components/header';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const [searchType, setSearchType] = useState('character');
  const [page, setPage] = useState(1);

  const { data, isLoading } = getCharacters({ "query": searchType, "page": page, "filter": [{ "key": "name", "value": searchTerm }, { "key": "status", "value": statusFilter }, { "key": "gender", "value": genderFilter }] }, searchType);

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setGenderFilter('');
  }

  const onSearchTypeChange = (type: string) => {
    setSearchType(type);
  }

  return (
    <div className='container'>
      <Header onNavigate={onSearchTypeChange} />
      <div className='card-list-header'>
        <input onChange={(e) => {setSearchTerm(e.target.value), setPage(1)}} type="text" placeholder="Search by name" />
        {searchType === 'character' && <div className='filters'>
          <select value={statusFilter} onChange={(e) => {setStatusFilter(e.target.value), setPage(1)}}>
            <option value="">All</option>
            <option value="alive">Alive</option>
            <option value="dead">Dead</option>
            <option value="unknown">Unknown</option>
          </select>
          <select value={genderFilter} onChange={(e) => {setGenderFilter(e.target.value), setPage(1)}}>
            <option value="">All</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
          <button style={{display: (searchTerm || statusFilter || genderFilter) ? 'block' : 'none'}} onClick={clearFilters}>Clear</button>
        </div>}
      </div>
      {isLoading && <div className='card-empty'>Loading...</div>}
      {!data?.results?.length && !isLoading && <div className='card-empty'>No results found</div>}
      <div className='card-list'>
        {data?.results?.map((item: any) => (
          <a  href={`/${searchType}/${item.id}`} className="card" key={item.id}>
            {(() => {
              switch (searchType) {
                case 'character':
                  return (
                    <div className='card-details'>
                      <img src={item.image} alt={item.name} />
                      <div>{item.name}</div>
                      <div>{item.status} - {item.species}</div>
                    </div>
                  );
                case 'location':
                  return (
                    <div className={`card-details location-card`} onClick={() => console.log(`Viewing details for ${item.url}`)}>
                      <div>{item.name}</div>
                      <div className='location-card-p'>Dimension: {item.dimension}</div>
                      <div className='location-card-p'>Type: {item.type}</div>
                      <div className='location-card-p'>Created: {new Date(item.created).toLocaleDateString()}</div>
                    </div>
                  );
                case 'episode':
                  return (
                    <div className='card-details' onClick={() => console.log(`Viewing details for ${item.url}`)}>
                      <div>{item.name}</div>
                      <div>Air Date: {item.air_date}</div>
                      <div>Episode: {item.episode}</div>
                    </div>
                  );
                default:
                  return null;
              }
            })()}
          </a>
        ))}
      </div>
      <div className='pagination-container'>
        {data?.info?.pages && (
          <div className='pagination'>
            <button disabled={page === 1} onClick={() => setPage(1)}>First</button>
            {page > 3 && <button onClick={() => setPage((old) => Math.max(old - 3, 1))}>{page - 3}</button>}
            {page > 2 && <button onClick={() => setPage((old) => Math.max(old - 2, 1))}>{page - 2}</button>}
            {page > 1 && <button onClick={() => setPage((old) => Math.max(old - 1, 1))}>{page - 1}</button>}
            <span>Page {page}</span>
            {page < data.info.pages && <button onClick={() => setPage((old) => old + 1)}>{page + 1}</button>}
            {page < data.info.pages - 1 && <button onClick={() => setPage((old) => old + 2)}>{page + 2}</button>}
            {page < data.info.pages - 2 && <button onClick={() => setPage((old) => old + 3)}>{page + 3}</button>}
            <button disabled={page === data.info.pages} onClick={() => setPage(data.info.pages)}>Last</button>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
