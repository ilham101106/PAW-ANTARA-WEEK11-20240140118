/**
 * State management sederhana tanpa framework.
 * Satu "state" jadi sumber kebenaran, tiap kali berubah,
 * semua yang subscribe dikasih tau buat render ulang.
 */
function createStore(initialState) {
  let state = initialState;
  const listeners = [];

  function getState() {
    return state;
  }

  function setState(partialState) {
    const nextState = typeof partialState === 'function' ? partialState(state) : partialState;
    state = { ...state, ...nextState };
    listeners.forEach((listener) => listener(state));
  }

  function subscribe(listener) {
    listeners.push(listener);
    return function unsubscribe() {
      const index = listeners.indexOf(listener);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }

  return { getState, setState, subscribe };
}
