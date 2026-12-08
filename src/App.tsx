/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Stage1OrderSteps } from './components/Stage1OrderSteps';
import { Stage2BuildSundial } from './components/Stage2BuildSundial';
import { Stage3ShadowLab } from './components/Stage3ShadowLab';
import { TopBar } from './components/TopBar';
import { ExperimentStage } from './types/experiment';

export default function App() {
  const [currentStage, setCurrentStage] = useState<ExperimentStage>('order');
  const [orderCompleted, setOrderCompleted] = useState<boolean>(false);
  const [buildCompleted, setBuildCompleted] = useState<boolean>(false);
  const [resetKey, setResetKey] = useState<number>(0);
  const [navNotice, setNavNotice] = useState<string | null>(null);

  const handleSelectStage = (stage: ExperimentStage) => {
    if (stage === 'build' && !orderCompleted) {
      setNavNotice('Finish Step 1 first: put all 4 experiment sentences in order!');
      return;
    }
    if (stage === 'shadow' && !buildCompleted) {
      setNavNotice(
        orderCompleted
          ? 'Finish building your sundial on the plate before opening the Shadow Lab!'
          : 'Put the 4 steps in order and build your sundial first!'
      );
      return;
    }
    setNavNotice(null);
    setCurrentStage(stage);
  };

  const handleReset = () => {
    setOrderCompleted(false);
    setBuildCompleted(false);
    setCurrentStage('order');
    setNavNotice(null);
    setResetKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        currentStage={currentStage}
        orderCompleted={orderCompleted}
        buildCompleted={buildCompleted}
        onSelectStage={handleSelectStage}
        onReset={handleReset}
        navNotice={navNotice}
      />

      <main className="flex-1">
        {currentStage === 'order' && (
          <Stage1OrderSteps
            key={`order-${resetKey}`}
            orderCompleted={orderCompleted}
            onOrderVerified={() => {
              setOrderCompleted(true);
              setNavNotice(null);
            }}
            onProceedToBuild={() => {
              setNavNotice(null);
              setCurrentStage('build');
            }}
          />
        )}

        {currentStage === 'build' && (
          <Stage2BuildSundial
            key={`build-${resetKey}`}
            buildCompleted={buildCompleted}
            onBuildCompleted={() => {
              setBuildCompleted(true);
              setNavNotice(null);
            }}
            onProceedToShadowLab={() => {
              setNavNotice(null);
              setCurrentStage('shadow');
            }}
          />
        )}

        {currentStage === 'shadow' && <Stage3ShadowLab key={`shadow-${resetKey}`} />}
      </main>
    </div>
  );
}
