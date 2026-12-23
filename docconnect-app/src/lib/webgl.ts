let supported: boolean | undefined;

/** True when the device can draw WebGL2 on real graphics hardware. A software
 *  renderer counts as "no": the static picture is the better experience there. */
export const hasWebgl = (): boolean => {
  if (supported === undefined) {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    supported = gl !== null;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
  return supported;
};
