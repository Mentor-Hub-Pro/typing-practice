// অটোমেটিক টেক্সট জেনারেটর (একই প্যাটার্নে ১২টি করে প্যারাগ্রাফ বানাবে)
function generateTests(baseTexts) {
    let arr = [];
    for(let i=1; i<=12; i++) {
        baseTexts.forEach(t => arr.push(t));
    }
    return arr;
}

const courses = [
    {
        title: "Course 1: Basic Touch Typing",
        lessons: [
            { name: "1.1 Home Row (asdf jkl;)", texts: generateTests(["asdf jkl; asdf jkl; sad lad fad jak", "a sad lass falls jak asks dad fad", "ask dad lass falls jak asks fad sad"]) },
            { name: "1.2 Top Row (qwerty)", texts: generateTests(["qwerty poiuyt qwerty poiuyt", "the quick brown fox jumps over", "pretty power tower request type"]) },
            { name: "1.3 Bottom Row (zxcvbn)", texts: generateTests(["zxcvbn m,./ zxcvbn m,./", "crazy vampire mixes venom", "zebra crosses valley beneath night"]) }
        ]
    },
    {
        title: "Course 2: Complete Alphabet (a-z)",
        lessons: [
            { name: "2.1 Small Letters (a-z)", texts: generateTests(["abcdefghijklmnopqrstuvwxyz", "the quick brown fox jumps over the lazy dog", "pack my box with five dozen liquor jugs"]) },
            { name: "2.2 Capital Letters (A-Z)", texts: generateTests(["ABCDEFGHIJKLMNOPQRSTUVWXYZ", "THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG", "PACK MY BOX WITH FIVE DOZEN LIQUOR JUGS"]) },
            { name: "2.3 Mixed Case (Aa-Zz)", texts: generateTests(["AaBbCcDdEeFfGgHhIiJjKkLlMm", "NnOoPpQqRrSsTtUuVvWwXxYyZz", "Typing Master Pro is The Best Software for Learning"]) }
        ]
    },
    {
        title: "Course 3: Numbers & Symbols",
        lessons: [
            { name: "3.1 Numbers (1234567890)", texts: generateTests(["1234567890 1234567890", "19 28 37 46 55 64 73 82 91 100", "my pin is 1234 and phone is 9876543210"]) },
            { name: "3.2 Shift Keys (!@#$%^&*)", texts: generateTests(["!@#$%^&*() !@#$%^&*()", "email me at provakar@typing.com", "100% discount! buy now for $50 only"]) }
        ]
    },
    {
        title: "Course 4: Long Paragraphs",
        lessons: [
            { name: "4.1 English Stories", texts: generateTests(["Once upon a time there lived a king who had a beautiful daughter. She loved to type on her computer all day long.", "The programmer sat at his desk, typing furiously. He knew that the best way to learn coding was to practice typing.", "Science has made our lives easier. We can communicate with anyone anywhere in the world in a matter of seconds."]) }
        ]
    }
];
