#target illustrator

// Development bridge: import a TYPEVA outlined SVG into the active document.
(function () {
    if (!app.documents.length) { alert('Open an Illustrator document first.'); return; }
    var target = app.activeDocument;
    var file = File.openDialog('Choose an outlined SVG exported from TYPEVA', '*.svg');
    if (!file) return;
    if (!/\.svg$/i.test(file.name)) { alert('Choose an SVG file.'); return; }
    var source = null;
    try {
        source = app.open(file);
        source.activate();
        app.executeMenuCommand('selectall');
        if (!source.selection.length) throw new Error('The SVG has no selectable artwork.');
        app.copy();
        target.activate();
        app.paste();
        var pasted = [];
        for (var i = 0; i < target.selection.length; i++) pasted.push(target.selection[i]);
        if (!pasted.length) throw new Error('Illustrator did not paste any artwork.');
        var group = target.groupItems.add();
        group.name = 'TYPEVA — ' + decodeURI(file.name);
        for (var j = 0; j < pasted.length; j++) pasted[j].move(group, ElementPlacement.PLACEATEND);
        var a = target.artboards[target.artboards.getActiveArtboardIndex()].artboardRect;
        var b = group.visibleBounds;
        group.translate((a[0] + a[2] - b[0] - b[2]) / 2, (a[1] + a[3] - b[1] - b[3]) / 2);
        target.selection = null;
        group.selected = true;
        source.close(SaveOptions.DONOTSAVECHANGES);
        source = null;
        target.activate();
    } catch (error) {
        if (source) { try { source.close(SaveOptions.DONOTSAVECHANGES); } catch (_) {} }
        try { target.activate(); } catch (_) {}
        alert('TYPEVA import: ' + error.message);
    }
}());
