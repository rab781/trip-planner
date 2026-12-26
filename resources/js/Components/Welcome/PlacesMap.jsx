import { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';

const rupiah = (n) => 'Rp ' + new Intl.NumberFormat('id-ID').format(n);

function duration(minutes) {
    if (!minutes) return '';
    if (minutes < 60) return `${minutes} menit`;
    const hours = minutes / 60;
    return `${Number.isInteger(hours) ? hours : String(hours).replace('.', ',')} jam`;
}

function useDarkMode() {
    const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
    useEffect(() => {
        const observer = new MutationObserver(() =>
            setDark(document.documentElement.classList.contains('dark')),
        );
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        return () => observer.disconnect();
    }, []);
    return dark;
}

// Pas ke tempat yang sedang ditampilkan setiap kali filter zona berubah.
function FitToPlaces({ places }) {
    const map = useMap();
    useEffect(() => {
        if (places.length === 0) return;
        const bounds = places.map((p) => [Number(p.latitude), Number(p.longitude)]);
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13, animate: false });
    }, [map, places]);
    return null;
}

/**
 * Peta semua tempat di Serute. Titik berwarna menurut zona. Hanya pelengkap:
 * daftar lengkap tempat selalu ada di bawah dalam bentuk teks.
 */
export default function PlacesMap({ places, zoneColors }) {
    const dark = useDarkMode();
    // Di layar sentuh, geser satu jari harus menggulir halaman, bukan menggeser peta.
    const touchOnly = window.matchMedia('(pointer: coarse)').matches;

    return (
        <MapContainer
            center={[-6.85, 107.6]}
            zoom={10}
            scrollWheelZoom={false}
            dragging={!touchOnly}
            className="h-full w-full"
            attributionControl
        >
            <TileLayer
                key={dark ? 'dark' : 'light'}
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                className={dark ? 'map-tiles-dark' : 'map-tiles-light'}
            />
            <FitToPlaces places={places} />
            {places.map((place) => (
                <CircleMarker
                    key={place.id}
                    center={[Number(place.latitude), Number(place.longitude)]}
                    radius={8}
                    pathOptions={{
                        color: dark ? '#0b1219' : '#f6f7f5',
                        weight: 2,
                        fillColor: zoneColors[place.zone_id],
                        fillOpacity: 1,
                    }}
                >
                    <Popup>
                        <strong className="block text-sm">{place.name}</strong>
                        <span className="block text-xs">
                            {place.zone_name}, {duration(place.avg_visit_duration_minutes)}
                        </span>
                        <span className="block text-xs">
                            {place.min_ticket != null ? `Tiket mulai ${rupiah(place.min_ticket)}` : 'Belum ada data tiket'}
                        </span>
                    </Popup>
                </CircleMarker>
            ))}
        </MapContainer>
    );
}
