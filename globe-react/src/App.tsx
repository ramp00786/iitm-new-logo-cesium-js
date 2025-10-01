import React, { useEffect, useRef, useState } from 'react';
import * as Cesium from 'cesium';
import './App.css';

// Set Cesium Ion access token
Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiIzYjc4YTMzZS05YjVlLTQ3NmItOTFjYi1lYTQ0ZDljZmZiNzAiLCJpZCI6MzQ2Mjk0LCJpYXQiOjE3NTkzMTkzMjB9.Fnbcye50gM4KPO9GR8heKuYh3U1sRTH6wFfzsg9Gllg';

const App: React.FC = () => {
  const cesiumContainer = useRef<HTMLDivElement>(null);
  const viewer = useRef<Cesium.Viewer | null>(null);
  const [status, setStatus] = useState('Loading Globe...');
  const [isAnimating, setIsAnimating] = useState(false);
  const [isRotating, setIsRotating] = useState(true);

  const INDIA_COORDINATES = {
    longitude: 78.962889,
    latitude: 20.593694
  };

  const initializeCesium = () => {
    if (!cesiumContainer.current) return;

    viewer.current = new Cesium.Viewer(cesiumContainer.current, {
      homeButton: false,
      sceneModePicker: false,
      baseLayerPicker: false,
      navigationHelpButton: false,
      animation: false,
      timeline: false,
      fullscreenButton: false,
      geocoder: false,
      infoBox: false,
      selectionIndicator: false,
      terrainProvider: new Cesium.EllipsoidTerrainProvider()
    });

    // Set initial camera position to show full globe
    viewer.current.camera.flyHome(0);

    // Start rotation after a brief delay
    setTimeout(() => {
      startGlobeRotation();
      setStatus('Globe Rotating - Click Focus on India');
    }, 1000);
  };

  const startGlobeRotation = () => {
    if (!viewer.current) return;

    // Simple rotation by moving camera around the globe
    const rotateGlobe = () => {
      if (viewer.current && isRotating && !isAnimating) {
        viewer.current.scene.camera.rotate(Cesium.Cartesian3.UNIT_Z, -0.01);
      }
      if (isRotating) {
        requestAnimationFrame(rotateGlobe);
      }
    };

    rotateGlobe();
  };

  const startIndiaAnimation = () => {
    if (!viewer.current) return;

    setIsAnimating(true);
    setIsRotating(false); // Stop rotation during animation
    setStatus('Flying to India...');

    // Fly to India with smooth animation
    viewer.current.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(
        INDIA_COORDINATES.longitude,
        INDIA_COORDINATES.latitude,
        10000000 // Distance from surface
      ),
      orientation: {
        heading: 0.0,
        pitch: -Cesium.Math.PI_OVER_TWO,
        roll: 0.0
      },
      duration: 4.0,
      complete: () => {
        // Add India marker and zoom closer
        setTimeout(() => finalZoomToIndia(), 500);
      }
    });
  };

  const finalZoomToIndia = () => {
    if (!viewer.current) return;

    setStatus('Focusing on India...');

    viewer.current.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(
        INDIA_COORDINATES.longitude,
        INDIA_COORDINATES.latitude,
        5000000 // Closer view
      ),
      orientation: {
        heading: 0.0,
        pitch: -Cesium.Math.PI_OVER_TWO,
        roll: 0.0
      },
      duration: 2.0,
      complete: () => {
        addIndiaMarker();
        setStatus('India Centered');
        setIsAnimating(false);
      }
    });
  };

  const addIndiaMarker = () => {
    if (!viewer.current) return;

    viewer.current.entities.add({
      position: Cesium.Cartesian3.fromDegrees(
        INDIA_COORDINATES.longitude,
        INDIA_COORDINATES.latitude
      ),
      point: {
        pixelSize: 20,
        color: Cesium.Color.ORANGE,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 3
      },
      label: {
        text: 'INDIA\nभारत',
        font: '16pt Arial',
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 2,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -60),
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString('rgba(42, 42, 42, 0.8)')
      }
    });
  };

  const resetView = () => {
    if (!viewer.current || isAnimating) return;

    // Clear entities
    viewer.current.entities.removeAll();

    // Reset camera to home position
    viewer.current.camera.flyHome(2);

    setIsRotating(true);
    setTimeout(() => {
      startGlobeRotation();
      setStatus('Globe Reset - Rotating...');
    }, 2000);
  };

  const toggleRotation = () => {
    setIsRotating(!isRotating);
    if (!isRotating) {
      startGlobeRotation();
      setStatus('Globe Rotating');
    } else {
      setStatus('Globe Paused');
    }
  };

  useEffect(() => {
    if (cesiumContainer.current && !viewer.current) {
      initializeCesium();
    }

    return () => {
      if (viewer.current) {
        viewer.current.destroy();
        viewer.current = null;
      }
    };
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'r' && !isAnimating) {
        resetView();
      }
      if (event.key.toLowerCase() === 'i' && !isAnimating) {
        startIndiaAnimation();
      }
      if (event.key === ' ') { // Spacebar
        event.preventDefault();
        toggleRotation();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isAnimating, isRotating]);

  return (
    <div className="App">
      <div className="info">
        <div>Rotating Globe</div>
        <div>{status}</div>
      </div>

      <div 
        ref={cesiumContainer}
        className="cesium-container" 
      />

      <div className="controls">
        <button onClick={resetView} disabled={isAnimating}>
          Reset View (R)
        </button>
        <button onClick={startIndiaAnimation} disabled={isAnimating} style={{marginLeft: '10px'}}>
          Focus on India (I)
        </button>
        <button onClick={toggleRotation} style={{marginLeft: '10px'}}>
          {isRotating ? 'Pause' : 'Rotate'} (Space)
        </button>
      </div>
    </div>
  );
};

export default App;