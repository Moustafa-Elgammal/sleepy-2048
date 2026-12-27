/* English: the words the game writes while it runs. The page's own words are in index.html (marked data-i18n).
 * Every other language translates these keys and the page's keys (see docs/adding-a-language.md).
 * {name} is filled in by the game. Texts about an animal get {name} (a level's name, like "Rosy"), {one} ("bunny"),
 * {look} (the two together, "Rosy bunny"), {many} ("Bunnies") and {title} ("Bunny").
 */
'use strict';
addLang({
  code: 'en',
  name: 'English',
  dir: 'ltr',
  strings: {
    // an animal's text beside the board and its win heading, when its file doesn't give its own; {goal} becomes the goal's name
    'animal.sub': 'Slide the {many}. When two of the <b>same</b> {one} meet, they become a new, bigger one! Can you reach the {goal}?',
    'animal.win': '{goal}!',
    // joining words: "King bear, Diamond bear and Star bear"
    'list.sep': ', ',
    'list.and': ' and ',
    // after a label, like "Bunny:" in Credits and "Sound: On" (French puts a space before it)
    'colon': ':',
    // How to play names the top levels and the goal
    'help.top': (v) => `The biggest ones are ${v.tops}. Make ${v.one ? 'the ' : ''}<b>${v.goal}</b> to win, then keep going if you like!`,
    'board.reversed': 'In Nightmare they are reversed: up moves the tiles down, left moves them right.',
    'stop': 'Stop',
    'on': 'On',
    'off': 'Off',
    'stickers.new': 'Stickers, {n} new',
    'toast.new': 'New: {look}!',
    // stickers earned in Nightmare are a collection of their own, so their texts (the keys ending in .nightmare) say so
    'toast.sticker': 'New sticker: {look}!',
    'toast.sticker.nightmare': 'New Nightmare sticker: {look}!',
    // before a toast for little ones, kids and big kids: one of these, picked at random
    'praise': 'Well done!|Great job!|Super!|Yay!|Wow!',
    'toast.almost': 'Almost there! Next: {goal}!',
    'who.little': 'Little one',
    'who.little.age': 'About 3 to 5',
    'who.kid': 'Kid',
    'who.kid.age': 'About 6 to 9',
    'who.big': 'Big kid',
    'who.big.age': '10 and up',
    'who.grown': 'Grown-up',
    'who.grown.age': 'The full challenge',
    'who.goal': 'Goal: {goal}',
    'who.ready': 'Ready for a bigger challenge?',
    'who.next': 'Next goal: {goal}',
    'ladder': '{title} ladder',
    'ladder.missing': '{name}, not made yet',
    'book.sum': 'You have {n} of {total} stickers. Make a new animal to get its sticker!',
    // the Nightmare page of the sticker book counts its own stickers
    'book.sum.night': 'You have {n} of {total} Nightmare stickers. Make a new animal in Nightmare mode to get its sticker!',
    'book.row': '{n} of {total}',
    'book.missing': 'Sticker {lv}, not found yet',
    // a complete row (every sticker of an animal): its words in the book, and how many animals are complete
    'book.done': 'All found!',
    'book.done.sum': '{n} of {total} animals complete.',
    'book.missing.short': 'Not found yet',
    'over': 'No more moves!',
    'over.nightmare': 'The nightmare got you!',
    'over.animal': 'Great try! Your biggest was {name} the {one}.',
    'over.number': 'Great try! Your biggest number was {name}.',
    'win': 'You did it! Amazing!',
    'win.sticker': 'The {name} sticker is in your book!',
    'win.sticker.nightmare': 'The {name} Nightmare sticker is in your book!',
    // the move that finds an animal's last sticker. Numbers have no {one}, so they get their own text
    'cheer': 'You collected every {one} sticker!',
    'cheer.nightmare': 'You collected every {one} Nightmare sticker!',
    'cheer.number': 'You collected every number sticker!',
    'cheer.number.nightmare': 'You collected every number Nightmare sticker!',
    // Hint, read by screen readers: in Dream the way the tiles go, in Nightmare the key to press
    'hint.go.left': 'Hint: go left',
    'hint.go.right': 'Hint: go right',
    'hint.go.up': 'Hint: go up',
    'hint.go.down': 'Hint: go down',
    'hint.press.left': 'Hint: press left',
    'hint.press.right': 'Hint: press right',
    'hint.press.up': 'Hint: press up',
    'hint.press.down': 'Hint: press down',
    // Credits: "Numbers, butterflies and the sleepy music: made inside the game"
    'credits.music': 'the sleepy music',
    'credits.inside': 'made inside the game',
    'saving.on': 'Saving is on.',
    'saving.off': 'Saving is off. Saved data was removed.',
    'saving.deleted': 'Saved progress and settings were deleted from this device.',
    'update.say': 'A new version is ready. Press Refresh to get it.',
    'langs.button': 'Language: {name}',
    'langs.now': 'The game is now in English.',
    // Bedtime: the time left on the moon button ("12 min"), its name and the Bedtime window ("Bedtime in 12 minutes"), and the Good night window
    'bed.min': '{n} min',
    'bed.in': (v) => `Bedtime in ${v.n} minute${v.n === 1 ? '' : 's'}`,
    'bed.off': 'The bedtime timer is off.',
    'night.saved': 'Time to sleep. Your game is saved. Sweet dreams!',
    'night.text': 'Time to sleep. Sweet dreams!',
  },
});
