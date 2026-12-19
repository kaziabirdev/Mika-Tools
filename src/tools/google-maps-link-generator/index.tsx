import { useState } from 'react';
import { LinkResult, Note, SelectField, TextField } from '../../components/batch29';

export default function GoogleMapsLinkGenerator() {
  const [mode, setMode] = useState('place');
  const [query, setQuery] = useState('Dhaka, Bangladesh');
  const [lat, setLat] = useState('23.8103');
  const [lng, setLng] = useState('90.4125');
  const [zoom, setZoom] = useState('12');
  const url = mode === 'place'
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : mode === 'coords'
      ? `https://www.google.com/maps/@?api=1&map_action=map&center=${encodeURIComponent(`${lat},${lng}`)}&zoom=${encodeURIComponent(zoom)}`
      : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
  return (
    <div className="space-y-5">
      <div className="panel space-y-4">
        <SelectField label="Link type" value={mode} onChange={setMode} options={[
          { value: 'place', label: 'Place / address search' },
          { value: 'coords', label: 'Coordinates with zoom' },
          { value: 'directions', label: 'Directions to a place' },
        ]} />
        {mode === 'coords' ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Latitude" value={lat} onChange={setLat} />
            <TextField label="Longitude" value={lng} onChange={setLng} />
            <TextField label="Zoom (1–21)" value={zoom} onChange={setZoom} />
          </div>
        ) : (
          <TextField label={mode === 'directions' ? 'Destination' : 'Place or address'} value={query} onChange={setQuery} />
        )}
      </div>
      <LinkResult url={url} label="Open in Google Maps" />
      <Note>Uses Google's official Maps URL API (api=1) — stable across web and mobile apps, no API key needed.</Note>
    </div>
  );
}
