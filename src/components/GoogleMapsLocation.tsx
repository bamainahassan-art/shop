import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';

interface Coordinates {
  lat: number;
  lng: number;
}

interface ResolvedPlace {
  position: Coordinates;
  label: string;
  address?: string;
}

function LocationSearchPin({
  queryText,
  businessName,
  onResolved,
}: {
  queryText: string;
  businessName: string;
  onResolved: (place: ResolvedPlace) => void;
}) {
  const placesLib = useMapsLibrary('places');
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const lastFetchedRef = useRef<string | null>(null);
  const onResolvedRef = useRef(onResolved);
  onResolvedRef.current = onResolved;

  useEffect(() => {
    if (!placesLib || !queryText) return;
    if (lastFetchedRef.current === queryText) return;
    if (inFlightRef.current?.key === queryText) return;

    let cancelled = false;
    const runLookup = async () => {
      try {
        const { Place } = placesLib;
        const response = await Place.searchByText({
          textQuery: queryText,
          fields: ['location', 'displayName', 'formattedAddress'],
          maxResultCount: 1,
        });
        if (cancelled) return;
        const first = response.places?.[0];
        if (first?.location) {
          const lat = first.location.lat();
          const lng = first.location.lng();
          onResolvedRef.current({
            position: { lat, lng },
            label: businessName,
            address: first.formattedAddress || queryText,
          });
        }
        lastFetchedRef.current = queryText;
      } catch (err) {
        if (cancelled) return;
        console.error('Google Places lookup failed:', err);
        lastFetchedRef.current = queryText;
      } finally {
        if (inFlightRef.current?.key === queryText) {
          inFlightRef.current = null;
        }
      }
    };

    const promise = runLookup();
    inFlightRef.current = { key: queryText, promise };

    return () => {
      cancelled = true;
    };
  }, [placesLib, queryText, businessName]);

  return null;
}

interface GoogleMapsLocationProps {
  queryText: string;
  businessName: string;
  address: string;
}

export function GoogleMapsLocation({
  queryText,
  businessName,
  address,
}: GoogleMapsLocationProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [resolved, setResolved] = useState<ResolvedPlace | null>(null);
  const [quotaReached, setQuotaReached] = useState(false);

  useEffect(() => {
    const handler = () => setQuotaReached(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const externalMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    queryText || address,
  )}`;

  if (!apiKey || quotaReached) {
    return (
      <div className="bg-[#F5F6F8] border border-[#E2E6EC] p-8 flex flex-col items-start justify-between gap-6 min-h-[320px]">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#102B50]">
            <MapPin className="w-4 h-4 text-[#A6851B]" />
            <span>Store Area</span>
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#102B50]">
            {businessName}
          </h3>
          <p className="text-sm text-[#526074] leading-relaxed max-w-md">{address}</p>
          <p className="text-xs text-[#526074]">
            {quotaReached
              ? 'Live map preview is temporarily unavailable. Use the link below to open Google Maps directly.'
              : 'Map API key is not configured in this environment. Open the location directly in Google Maps.'}
          </p>
        </div>
        <a
          href={externalMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#102B50] hover:bg-[#1B3E6E] transition-colors whitespace-nowrap"
        >
          Open in Google Maps
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  // Neutral Nigeria center until live Places API (New) lookup resolves the exact area
  const center: Coordinates = resolved?.position ?? { lat: 11.45, lng: 9.48 };

  return (
    <div className="border border-[#E2E6EC] bg-white overflow-hidden">
      <div className="h-[360px] w-full relative">
        <APIProvider apiKey={apiKey} language="en" region="NG">
          <LocationSearchPin
            queryText={queryText || address}
            businessName={businessName}
            onResolved={setResolved}
          />
          <GoogleMap
            mapId="DEMO_MAP_ID"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            defaultCenter={center}
            center={center}
            zoom={resolved ? 13 : 9}
            gestureHandling="cooperative"
            disableDefaultUI={false}
            streetViewControl={false}
            mapTypeControl={false}
            className="w-full h-full"
          >
            {resolved && (
              <AdvancedMarker position={resolved.position} title={resolved.label}>
                <Pin
                  background="#102B50"
                  borderColor="#D4AF37"
                  glyphColor="#FFFFFF"
                />
              </AdvancedMarker>
            )}
          </GoogleMap>
        </APIProvider>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 bg-[#F5F6F8] border-t border-[#E2E6EC]">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#102B50] truncate">{businessName}</p>
          <p className="text-xs text-[#526074] truncate">
            {resolved?.address || address}
          </p>
        </div>
        <a
          href={externalMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#102B50] hover:text-[#A6851B] transition-colors whitespace-nowrap shrink-0"
        >
          Open in Google Maps
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
