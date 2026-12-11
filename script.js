// Notes App - simple JavaScript for beginners

// ---------- Variables ----------
var colors = {
  none: '#999999',
  yellow: '#f5c542',
  green: '#4cc38a',
  blue: '#4a90e2',
  pink: '#ee6fa3',
  purple: '#9b6fe0',
  orange: '#f08a4b'
};

var notes = [];        // list of all notes
var editingId = null;  // id of the note being edited (null = adding a new note)


// ---------- Save and load notes (localStorage) ----------
function saveNotes() {
  localStorage.setItem('notes', JSON.stringify(notes));
}

function loadNotes() {
  var saved = localStorage.getItem('notes');
  if (saved) {
    notes = JSON.parse(saved);
  }
}


// ---------- Dark mode ----------
function toggleDarkMode() {
  document.body.classList.toggle('dark');
  if (document.body.classList.contains('dark')) {
    localStorage.setItem('darkMode', 'yes');
    document.getElementById('themeBtn').textContent = 'Light Mode';
  } else {
    localStorage.setItem('darkMode', 'no');
    document.getElementById('themeBtn').textContent = 'Dark Mode';
  }
}

function loadDarkMode() {
  if (localStorage.getItem('darkMode') === 'yes') {
    document.body.classList.add('dark');
    document.getElementById('themeBtn').textContent = 'Light Mode';
  }
}


// ---------- Show notes (with search and colour filter) ----------
function showNotes() {
  var list = document.getElementById('notesList');
  var search = document.getElementById('search').value.toLowerCase();
  var filter = document.getElementById('filterColor').value;
  var pinnedNotes = [];
  var otherNotes = [];

  list.innerHTML = '';

  // go through the notes from newest to oldest
  for (var i = notes.length - 1; i >= 0; i--) {
    var note = notes[i];

    // colour filter
    if (filter !== 'all' && note.color !== filter) {
      continue;
    }

    // search in title and text
    var allText = (note.title + ' ' + note.text).toLowerCase();
    if (allText.indexOf(search) === -1) {
      continue;
    }

    // pinned notes go in their own list so they come first
    if (note.pinned) {
      pinnedNotes.push(note);
    } else {
      otherNotes.push(note);
    }
  }

  var visibleNotes = pinnedNotes.concat(otherNotes);

  for (var j = 0; j < visibleNotes.length; j++) {
    list.appendChild(makeCard(visibleNotes[j]));
  }

  // message when nothing is shown
  var message = document.getElementById('emptyMessage');
  if (visibleNotes.length === 0) {
    message.textContent = 'No notes to show.';
  } else {
    message.textContent = '';
  }
}

// Makes one note card
function makeCard(note) {
  var card = document.createElement('div');
  card.className = 'note';
  card.style.borderLeftColor = colors[note.color];

  var title = document.createElement('h3');
  title.textContent = note.title || 'Untitled';
  if (note.pinned) {
    title.textContent = '📌 ' + title.textContent;
  }

  var text = document.createElement('p');
  text.textContent = note.text;

  var editBtn = document.createElement('button');
  editBtn.textContent = 'Edit';
  editBtn.onclick = function () {
    editNote(note.id);
  };

  var pinBtn = document.createElement('button');
  pinBtn.textContent = note.pinned ? 'Unpin' : 'Pin';
  pinBtn.onclick = function () {
    note.pinned = !note.pinned;
    saveNotes();
    showNotes();
  };

  var deleteBtn = document.createElement('button');
  deleteBtn.textContent = 'Delete';
  deleteBtn.onclick = function () {
    deleteNote(note.id);
  };

  card.appendChild(title);
  card.appendChild(text);
  card.appendChild(editBtn);
  card.appendChild(pinBtn);
  card.appendChild(deleteBtn);
  return card;
}


// ---------- Create and edit notes ----------
function saveNote() {
  var title = document.getElementById('noteTitle').value;
  var text = document.getElementById('noteText').value;
  var color = document.getElementById('noteColor').value;
  var pinned = document.getElementById('notePinned').checked;

  if (title.trim() === '' && text.trim() === '') {
    alert('Please write a title or some text.');
    return;
  }

  if (editingId === null) {
    // new note
    var newNote = {
      id: Date.now(),
      title: title,
      text: text,
      color: color,
      pinned: pinned
    };
    notes.push(newNote);
  } else {
    // old note: find it and change it
    for (var i = 0; i < notes.length; i++) {
      if (notes[i].id === editingId) {
        notes[i].title = title;
        notes[i].text = text;
        notes[i].color = color;
        notes[i].pinned = pinned;
      }
    }
  }

  saveNotes();
  clearForm();
  showNotes();
}

// Puts the note's data in the form so it can be changed
function editNote(id) {
  for (var i = 0; i < notes.length; i++) {
    if (notes[i].id === id) {
      document.getElementById('noteTitle').value = notes[i].title;
      document.getElementById('noteText').value = notes[i].text;
      document.getElementById('noteColor').value = notes[i].color;
      document.getElementById('notePinned').checked = notes[i].pinned;
    }
  }

  editingId = id;
  document.getElementById('formHeading').textContent = 'Edit Note';
  document.getElementById('saveBtn').textContent = 'Update Note';
  document.getElementById('cancelBtn').style.display = 'inline-block';
  window.scrollTo(0, 0);   // go to the top where the form is
}

function cancelEdit() {
  clearForm();
}

// Empties the form and goes back to "Add a Note"
function clearForm() {
  document.getElementById('noteTitle').value = '';
  document.getElementById('noteText').value = '';
  document.getElementById('noteColor').value = 'none';
  document.getElementById('notePinned').checked = false;

  editingId = null;
  document.getElementById('formHeading').textContent = 'Add a Note';
  document.getElementById('saveBtn').textContent = 'Save Note';
  document.getElementById('cancelBtn').style.display = 'none';
}


// ---------- Delete a note ----------
function deleteNote(id) {
  if (confirm('Do you want to delete this note?')) {
    var newList = [];
    for (var i = 0; i < notes.length; i++) {
      if (notes[i].id !== id) {
        newList.push(notes[i]);
      }
    }
    notes = newList;
    saveNotes();
    showNotes();
  }
}


// ---------- Start the app ----------
loadDarkMode();
loadNotes();
showNotes();
