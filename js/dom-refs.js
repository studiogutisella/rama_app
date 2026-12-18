/* =====================================================================
   RAMA — referencias DOM cacheadas
   ===================================================================== */
(function (Rama) {
  'use strict';
  const { $ } = Rama;

  Rama.dom = {
    viewport: $('#viewport'),
    world:    $('#world'),
    edgesSvg: $('#edges'),
    nodesL:   $('#nodes'),
    statsEl:  $('#stats'),
    pop:      $('#pop'),
    panelEl:  $('#panel'),
    scrim:    $('#scrim'),
    outEl:    $('#out'),
    pfill:    $('#pfill'),
    ptxt:     $('#ptxt'),
    pmeta:    $('#pmeta'),
    toastEl:  $('#toast'),
    zvalEl:   $('#zval'),
    oPrefix:  $('#oPrefix'),
    pfxClear: $('#pfxClear'),
    pfxHint:  $('#pfxHint'),
    undoBtn:  $('#undoBtn'),
    redoBtn:  $('#redoBtn'),
    fab:      $('#fab'),
    closeP:   $('#closeP'),
    importFile: $('#importFile'),
  };
})(window.Rama = window.Rama || {});
