'use client';
import { useState } from 'react';
import { ArrowUpRight, ExternalLink, MapPin, Pencil } from 'lucide-react';
import type { Site } from '@/lib/model';
import { locationMaps } from '@/lib/location-maps';

export interface LocationCoordinates {
  lat: number;
  lon: number;
}

export const OFFICE_COORDINATES: Record<string, LocationCoordinates> = {
  'head-office': { lat: 8.7915, lon: 78.1348 },
  'regional-office': { lat: 8.7139, lon: 77.7567 }
};

export function getLocationCoordinates(location?: { id?: string; name?: string; address?: string } | null): LocationCoordinates | null {
  if (!location) return null;
  if (location.id && OFFICE_COORDINATES[location.id]) {
    return OFFICE_COORDINATES[location.id];
  }
  const text = `${location.name || ''} ${location.address || ''}`.toLowerCase();
  if (text.includes('tirunelveli') || text.includes('perumalpuram')) {
    return OFFICE_COORDINATES['regional-office'];
  }
  if (text.includes('thoothukudi') || text.includes('tuticorin') || text.includes('bryant')) {
    return OFFICE_COORDINATES['head-office'];
  }
  if (location.address && location.address.trim()) {
    return OFFICE_COORDINATES['head-office'];
  }
  return null;
}

export function getOsmEmbedUrl(coords: LocationCoordinates | null): string {
  if (!coords) return '';
  const delta = 0.01;
  const minLon = (coords.lon - delta).toFixed(4);
  const minLat = (coords.lat - delta).toFixed(4);
  const maxLon = (coords.lon + delta).toFixed(4);
  const maxLat = (coords.lat + delta).toFixed(4);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${coords.lat}%2C${coords.lon}`;
}

export function getOsmViewUrl(coords: LocationCoordinates | null, address?: string): string {
  if (coords) {
    return `https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lon}#map=16/${coords.lat}/${coords.lon}`;
  }
  if (address && address.trim()) {
    return `https://www.openstreetmap.org/search?query=${encodeURIComponent(address.trim())}`;
  }
  return '';
}

export function LocationsSection({ locations, onEdit }: { locations: NonNullable<Site['settings']['locations']>; onEdit?: () => void }) {
  const [activeId, setActiveId] = useState(locations[0]?.id || '');

  if (!locations.length && !onEdit) return null;

  const activeLocation = locations.find(loc => loc.id === activeId) || locations[0];
  const activeMaps = activeLocation ? locationMaps(activeLocation) : undefined;
  const mapEmbedUrl = activeMaps?.embedUrl || '';
  const googleMapsSearchUrl = activeMaps?.openUrl || '';

  return (
    <section className="locations-section editable" aria-labelledby="locations-title">
      <div className="container">
        <div className="section-heading">
          <div>
            <div className="eyebrow">CLOSE TO OUR COMMUNITY</div>
            <h2 id="locations-title">Our locations</h2>
          </div>
          <p>Connect with our team at our local centres.</p>
        </div>

        <div className="locations-layout">
          <div className="locations-map-container">
            {locations.length > 1 && (
              <div className="map-header-tabs" role="tablist" aria-label="Select office location">
                {locations.map((location, index) => {
                  const isSelected = (location.id === (activeLocation?.id || locations[0]?.id));
                  const shortName = location.name.replace(/\s*\(.*?\)/, '').trim() || `Location ${index + 1}`;
                  return (
                    <button
                      key={location.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={`map-tab ${isSelected ? 'is-active' : ''}`}
                      onClick={() => setActiveId(location.id)}
                    >
                      <MapPin size={14} />
                      <span>{shortName}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="location-map-wrapper google-map-wrapper">
              {mapEmbedUrl ? (
                <iframe
                  key={activeLocation?.id}
                  title={`Google Map for ${activeLocation?.name || 'Hill Charity'}`}
                  src={mapEmbedUrl}
                  className="location-map-embed google-map-embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="map-placeholder">Location address not available</div>
              )}
            </div>

            {activeLocation && (
              <div className="map-footer-bar">
                <span className="map-footer-label">
                  <MapPin size={14} />
                  <span>{activeLocation.name}</span>
                </span>
                {googleMapsSearchUrl && (
                  <a
                    href={googleMapsSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="map-footer-link"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="location-cards">
            {locations.map((location, index) => {
              const isSelected = (location.id === (activeLocation?.id || locations[0]?.id));
              const mapUrl = locationMaps(location).openUrl;
              return (
                <article
                  className={`location-card ${isSelected ? 'is-active' : ''}`}
                  key={location.id}
                  id={`location-${location.id}`}
                  onClick={() => setActiveId(location.id)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={e => {
                    if(e.target!==e.currentTarget)return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveId(location.id);
                    }
                  }}
                  aria-label={`Select ${location.name}`}
                >
                  <span className="location-number">
                    <MapPin size={18} />
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h3>{location.name}</h3>
                  <p>{location.description}</p>
                  <address>{location.address}</address>
                  {mapUrl && (
                    <a
                      className="text-link"
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={e => e.stopPropagation()}
                    >
                      View on Google Maps
                      <ArrowUpRight size={16} />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </div>
      {onEdit && (
        <button className="edit-marker" onClick={onEdit}>
          <Pencil size={14} />Edit locations
        </button>
      )}
    </section>
  );
}
