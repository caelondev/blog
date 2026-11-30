---
title: "Intro to the Iglot Programming Language"
date: "2026-11-28"
excerpt: "i couldn't find a type safe, fast scripting language that wasn't a mess, so i got lazy and made my own. here's a tour of it"
tags: ["iglot", "programming-languages", "compilers", "tutorial"]
---

this is a walk through iglot, top to bottom, with code you can read as you go. iglot is still a work in progress, so some of what's here will grow.

i'll explain why it exists first, then we'll get to the code.

## contents

1. [why does this exist](#why-does-this-exist)
2. [hello, world](#hello-world)
3. [comments](#comments)
4. [types](#types)
   - [primitive types](#primitive-types)
   - [non-primitive types](#non-primitive-types)
5. [variables](#variables)
6. [literals and operators](#literals-and-operators)
   - [literals](#literals)
   - [arithmetic](#arithmetic)
   - [comparison](#comparison)
   - [logical](#logical)
   - [nullable fallback](#nullable-fallback)
7. [control flow](#control-flow)
   - [if / else](#if--else)
   - [loops](#loops)
   - [break and return are expressions](#break-and-return-are-expressions)
   - [block expressions and prop](#block-expressions-and-prop)
8. [functions](#functions)
   - [declaring](#declaring)
   - [returning](#returning)
   - [calling](#calling)
9. [modules and imports](#modules-and-imports)
   - [the module header](#the-module-header)
   - [importing](#importing)
   - [nested imports](#nested-imports)
   - [root imports](#root-imports)
   - [aliases](#aliases)
   - [module rules](#module-rules)
10. [arrays](#arrays)
    - [bare braces](#bare-braces)
11. [structs](#structs)
    - [declaring](#declaring-1)
    - [creating](#creating)
    - [reading and writing members](#reading-and-writing-members)
12. [nullables](#nullables)
    - [defaulting with or_else](#defaulting-with-or_else)
    - [bailing out with or_else](#bailing-out-with-or_else)
13. [built-ins](#built-ins)
14. [reading compiler errors](#reading-compiler-errors)
15. [putting it together](#putting-it-together)
16. [where to go from here](#where-to-go-from-here)

## why does this exist

i wanted a scripting language that's type safe and fast. not one or the other. both.

i couldn't find one i liked. everything i looked at was bloated and unreadable.

i tried js and python. they're fine, but on their own they aren't enough. typescript is the usual fix for js, but it bloats my file tree, so that was out too.

and since i was too lazy to learn another language, i made one myself. lmao.

so that's iglot. small, typed, and hopefully readable. i wrote it in zig, and the source is [on codeberg](https://git.caelondev.net/repos/iglot). the tour documentation lives in the same repo at `docs/tour.md`. you don't need to know it already. there are a few quirks i'll point out as we go.

## hello, world

every program starts at `main`. save this as `main.iglot`:

```iglot
module main;

fn main() void: {
  println#({ "Hello, World!" });
}
```

four things in those few lines are worth slowing down for.

**every file starts with `module`.** that first line says "this file is a module called `main`", and the name has to match the filename. there's a whole section on modules later. for now just know it always goes first. every example from here on includes it, and wraps its code in a function, so you can copy any of them straight into a file.

**blocks start with a colon.** functions, `if`, `loop` and `struct` all follow the same shape: the header, a `:`, then a `{ ... }` body. you'll see it everywhere.

**`void` is a return type.** `main` returns nothing, so it says so.

**`println#` ends with a `#`.** that marks a built-in, a function the compiler provides, so you can tell what's yours from what's the compiler's. also notice the argument is wrapped in braces: `{ "Hello, World!" }`. `println#` and `print#` take any number of values, and the braces hand them over as a group. more on braces in the arrays section.

one more rule: the entry module is always named `main`, and it has to define a `main` function. leave it out and the compiler stops you with an error. other modules don't need one, since nothing runs them directly.

## comments

comments start with a double dash and run to the end of the line:

```iglot
module main;

fn main() void: {
  println#({ ":)" }); -- this is a comment
}
```

## types

### primitive types

iglot has six primitive types:

| Type      | Meaning         |
| --------- | --------------- |
| `int`     | 64-bit integer  |
| `wideint` | 128-bit integer |
| `float`   | 32-bit float    |
| `double`  | 64-bit float    |
| `bool`    | `true` / `false`|
| `string`  | Text            |

an `int` is 64 bits and a `wideint` is 128 bits, so if you need more room, there it is.

### non-primitive types

then there are the non-primitive types, built from other types or describing something special:

| Type       | Meaning                                                            |
| ---------- | ------------------------------------------------------------------ |
| `void`     | Return type of functions that return nothing                       |
| `[n]T`     | Array of `n` elements of type `T` (size known at compile time)     |
| `fn (...)` | Function type, carried by identifiers that are functions           |
| `const T`  | Constant                                                           |
| `fin T`    | Final                                                              |
| `?T`       | Nullable `T`                                                       |
| `null`     | The type of the `null` value                                       |

function types are written like this:

```iglot
fn (type, type, ...) ret_type
```

so a function that takes two `int`s and returns an `int` has the type `fn (int, int) int`. you'll run into these in compiler messages and when reading about built-ins.

## variables

two ways to declare a variable. they only differ in whether you spell out the type:

```iglot
module main;

fn main() void: {
  x :: int = 10;        -- explicit type
  x :: const int = 10;  -- constant variable
  x :: fin int = 10;    -- final variable
  x ::= 10;             -- inferred type
  x = 20;               -- reassign
}
```

read `::` as "is of type". so `x :: int = 10` is "x, of type int, equals 10". `::=` leaves the type out and lets the compiler work it out from the value. once the variable exists, plain `=` reassigns it.

## literals and operators

### literals

literals are what you'd expect:

```iglot
module main;

fn main() void: {
  10; -100;        -- integers
  10.0; -50.5;     -- floats
  "strings";       -- strings
  true; false;     -- booleans
  null;            -- null
}
```

one thing you might not expect. an integer literal turns into a `float` or `double` if that's what the compiler wants there. you don't have to write `0.0`:

```iglot
module main;

fn main() void: {
  x :: double = 0;       -- 0.0
  y :: float = 3;        -- 3.0
  println#({ x == 0 });  -- true, the 0 becomes a double
}
```

only literals do this. there are no implicit casts between variables, so an `int` variable never turns into a `double` on its own. that's on purpose. a literal has no type until the context gives it one. a variable already has one.

### arithmetic

```iglot
module main;

fn main() void: {
  1 + 1;   -- addition
  1 - 1;   -- subtraction
  1 * 1;   -- multiplication
  1 / 1;   -- division
}
```

### comparison

```iglot
module main;

fn main() void: {
  1 > 1;    -- greater than
  1 < 1;    -- less than
  1 >= 1;   -- greater than or equal to
  1 <= 1;   -- less than or equal to
  1 == 1;   -- equal to
  1 != 1;   -- not equal to
}
```

both sides of an operator have to be the same type. that goes for the arithmetic ones too, not just comparisons. the only exceptions are comparing against `null` and `or_else`, which have their own rules.

```iglot
module main;

fn main() void: {
  y :: double = 1.5;
  y == 0;   -- ok, the literal becomes a double
  0 == y;   -- error: int and double
}
```

yeah, the second one looks like it should work if the first one does. it doesn't, because a literal gets its type from the other side and the compiler reads left to right. in `y == 0` it already knows `y` is a `double` by the time it sees the `0`. in `0 == y` it sees the `0` first with nothing to go on, so it's an `int`, and then it runs into a `double`. put the literal on the right and move on.

### logical

logic uses words instead of symbols (except `!`):

```iglot
module main;

fn main() void: {
  !false;           -- NOT
  true and true;    -- AND
  true or false;    -- OR
}
```

### nullable fallback

`or_else` takes a nullable on the left and gives back its value, or the right side if it's `null`. the result is the plain type, so no `.?` afterwards:

```iglot
module main;

fn main() void: {
  x :: ?int = null;
  y ::= x or_else 5;   -- 5, and y is a plain int
  println#({ y });
}
```

it binds tighter than comparisons and looser than arithmetic, so `a or_else b + 1` means `a or_else (b + 1)`. more on it in [nullables](#nullables).

## control flow

### if / else

```iglot
module main;

fn main() void: {
  if x != null: {
    -- do something
  } else if 10 == 50: {
    -- do this
  } else: {
    -- something else
  }
}
```

same colon-then-block shape as everything else. if you only need one statement, you can skip the braces. any statement is valid after the `:`, not just an expression:

```iglot
module main;

fn if_statements() bool: {
  if cond: x = 10;
  else if cond_2: return false;
  else: return true;
}
```

### loops

right now iglot has one loop, and it's called `loop`. it runs forever until you `break`:

```iglot
module main;

fn main() void: {
  loop: {
    println#({ "THIS RUNS FOREVERRRRRRR!!!" });
    break; -- only allowed inside loops
  }
}
```

`break` is the way out, and it's only allowed inside a loop. a `break` belongs to the innermost loop around it, so in nested loops it only leaves the inner one. more loops are coming, but `loop` is the one that exists today. for now, if you want a counted loop, build one out of a variable, a condition and a `break`:

```iglot
module main;

fn main() void: {
  count ::= 0;
  loop: {
    if count == 3: break;
    println#({ count });
    count = count + 1;
  }
}
```

### break and return are expressions

`break` and `return` are expressions, not statements. that means they can appear anywhere an expression is allowed, not only on a line of their own:

```iglot
module main;

fn pointless() ?int: {
  x ::= return null; -- works, but pointless as-is
}

fn main() void: {
  loop: {
    x ::= break; -- same thing here
  }
}
```

`continue` is one too. it jumps to the next iteration of the loop.

the placement rules still apply:

- `break` and `continue` are only allowed inside a loop.
- `return` is only allowed inside a function.

a few things follow from this:

- `break` leaves the loop, so code after it in the same block never runs.
- `return` leaves the whole function, even from inside a loop. a loop that can only be left by `return` never lets control continue past it, so a function ending in such a loop doesn't need a `return` after it:

```iglot
module main;

fn first_big(limit :: int) int: {
  i ::= 0;
  loop: {
    if i > limit: return i;
    i = i + 1;
  }
  -- no return needed here, the loop can only be left by `return`
}

fn main() void: {
  println#({ first_big(5) });   -- 6
}
```

because they're expressions, `break`, `continue`, and `return` also work as the right side of [`or_else`](#bailing-out-with-or_else).

### block expressions and prop

everything so far has been one expression, like `1 + 1` or a call. sometimes you want to run a few statements, branch around, and end up with a single value. that's a block expression.

you name the block with `|label|` and hand a value out of it with `prop |label| value;`:

```iglot
module main;

fn pick(x :: int) int: {
  return |a|: {
    if x == 0: prop |a| 1;
    prop |a| 2;
  };
}

fn main() void: {
  println#({ pick(0) });   -- 1
  println#({ pick(3) });   -- 2
}
```

the block is labeled `a`, and `prop |a| 1` means "the value of `a` is 1, we're done". the block is a value, so you can just `return` it. if `x` is `0` the first `prop` fires and the block ends with 1. if not, it falls through to the second one and ends with 2.

`prop` is an expression of type `noreturn`, same as `return`, `break` and `continue`. it jumps to the end of the block, so anything after it on that path never runs. it never gives you a value of its own, so it works anywhere a leaving expression does.

#### nesting

blocks nest, and `prop` can target any label around it, not just the closest one. that's the whole reason labels exist:

```iglot
module main;

fn nested(x :: int) int: {
  return |outer|: {
    v ::= |inner|: {
      if x == 0: prop |outer| 7;   -- leaves both blocks
      prop |inner| 1;
    };
    prop |outer| v + 99;
  };
}

fn main() void: {
  println#({ nested(0) });   -- 7
  println#({ nested(3) });   -- 100
}
```

`prop |inner| 1` only ends the inner block, so `v` is 1 and the outer block keeps going. `prop |outer| 7` skips right past the inner block and ends the outer one. `v` never gets assigned.

#### prop with or_else

since `prop` is `noreturn`, it can be the right side of [`or_else`](#bailing-out-with-or_else). a `null` ends the block with a fallback right there, and after that line the variable is a plain non-nullable type:

```iglot
module main;

fn sum_or_default(a :: string, b :: string) int: {
  return |r|: {
    x ::= parse_to_int#(a) or_else prop |r| -1;   -- a isn't a number
    y ::= parse_to_int#(b) or_else prop |r| -1;   -- b isn't a number
    prop |r| x + y;
  };
}

fn main() void: {
  println#({ sum_or_default("1", "2") });     -- 3
  println#({ sum_or_default("1", "nope") });  -- -1
  println#({ sum_or_default("nope", "2") });  -- -1
}
```

same idea as `or_else return`, except it only leaves the block, not the whole function. the fallback becomes the block's value, and nothing after it has to deal with `null`.

#### prop with loops

a loop with no `break` can only be left some other way. if that way is a `prop`, you get a retry loop:

```iglot
module main;

fn ask_age() int: {
  return |age|: {
    loop: {
      n ::= parse_to_int#(prompt#("age: ")) or_else continue;
      if n < 0: continue;
      prop |age| n;
    }
  };
}

fn main() void: {
  println#({ "age:", ask_age() });
}
```

bad input hits `continue` and asks again. a good number hits `prop` and the block ends with it. there's no `break` in there, so `prop` is the only exit, which is what the block needs to count as yielding.

#### the rules

- **every path must yield or leave.** each path through the body has to end in `prop`, `return`, `break` or `continue`. if one can reach the closing brace without any of those, you get `block expression can reach its end without yielding a value`.
- **a block has to yield its own value.** a block that never does `prop |its_own_label|` has nothing to give, so you get `block expression never yields a value`. a `prop` to an outer label doesn't count, that value belongs to the outer block.
- **the type comes from context.** if there's an expected type (a `return` in a function, a typed declaration), that's the block's type. otherwise it takes the type of its first `prop`, and every later `prop` has to match.
- **literals adopt the expected type.** in a `double` or `?double` block, `prop |a| 0;` yields a `double`, same as the literal rule from earlier.
- **`prop` only leaves the block.** unlike `return`, it doesn't exit the function.
- **labels are unique.** a block can't reuse the label of a block it's inside.
- **`prop` needs a block.** using it outside one, or with a label that doesn't exist, is an error.
- **`prop` can't carry `void`.** it has to hand out an actual value.

## functions

### declaring

declare a function with `fn`, a name, typed parameters, a return type, then a colon and a body:

```iglot
module main;

fn main() void: {
  -- we're in a function
}

fn add(x :: int, y :: int) int: {
  return x + y;
}
```

parameters use the same `name :: type` form as variables, so there's only one syntax to remember.

### returning

`return` is an expression that exits the current function. it's only allowed inside functions, and it's optional in `void` functions:

```iglot
module main;

fn main() void: {}

fn add(a :: int, b :: int) int: {
  return a + b;
}
```

see [break and return are expressions](#break-and-return-are-expressions) for where else it can appear.

### calling

calling one looks like you'd expect:

```iglot
module main;

fn add(x :: int, y :: int) int: {
  return x + y;
}

fn main() void: {
  add(1, 2);
}
```

note the difference from built-ins. your own functions use plain parentheses, and built-ins carry the `#`. and if the function lives in another file, you call it through that file's module name. that's coming up next:

```iglot
module main;

import math;

fn main() void: {
  math.add(1, 2);
}
```

## modules and imports

so far everything has been one file, but real programs don't stay that way. so iglot has modules. every file is a module, and every module has its own scope, so two files can both have a function called `helper` and nothing breaks.

### the module header

every file says what it is on its first line:

```iglot
module math;
```

a few rules for it:

- it comes before everything else. comments above it are fine.
- it's required in every file.
- the name has to match the filename without the extension. `math.iglot` has to say `module math;`, otherwise you get a name mismatch error.
- files end in `.iglot`.

### importing

`import` goes right after the header, before any declarations. say we have a `math.iglot`:

```iglot
-- math.iglot
module math;

fn add(a :: int, b :: int) int: {
  return a + b;
}
```

and a `main.iglot` next to it that uses it:

```iglot
-- main.iglot
module main;

import math;

fn main() void: {
  println#({ math.add(1, 2) });   -- 3
}
```

`import math;` binds the name `math`, and you reach things inside it with a dot: `math.add`. you never write a bare `add`, so an import can't collide with your own names.

imported functions are just values, so they work anywhere a function does:

```iglot
module main;

import math;

fn main() void: {
  sum :: fn (int, int) int = math.add;
  println#({ sum(50, 100) });   -- 150
}
```

### nested imports

modules can live in directories. separate each directory and the file with `/`:

```iglot
-- tests/main.iglot
module main;

import utils/math/arithmetic;   -- loads utils/math/arithmetic.iglot

fn main() void: {
  arithmetic.sum_of(100, 2);
}
```

a few things to know:

- the last segment is the file, and every segment before it is a directory.
- the binding name is the last segment, so you use it as `arithmetic`, not `utils` or `utils/math/arithmetic`.
- a bare path is looked up from the directory of the file that contains the import.
- the module name in the header still has to match the last segment, so `arithmetic.iglot` says `module arithmetic;`.
- there is no `..`. a bare path can only go down, never up. if you need something outside the current directory, that's what root imports are for.

### root imports

prefix a path with `@/` to start from the **root** instead of the current directory. the root is the directory of the entry file, the one you pass to the cli. running `iglot run src/main.iglot` makes `src/` the root, no matter where you run it from:

```iglot
-- utils/math/arithmetic.iglot
module arithmetic;

import @/utils/printer;   -- always resolves from the root

fn sum_of(a :: int, b :: int) void: {
  printer.format("sum:", a + b);
}
```

a root import means the same thing from every file, so you can move a file around without breaking it.

using `@/` in a file that already sits in the root is an error, since a bare path there already starts at the root:

```iglot
-- main.iglot, in the root directory
module main;

import @/utils/printer;   -- error: redundant "@/" prefix
import utils/printer;     -- correct
```

### aliases

if the module's name is long, or clashes with something, give the import a different name with `::`. same operator you use for declarations:

```iglot
module main;

import m :: math;

fn main() void: {
  println#({ m.add(1, 2) });
}
```

aliasing works on paths too:

```iglot
module main;

import arith :: utils/math/arithmetic;
import p :: @/utils/printer;

fn main() void: {
  arith.sum_of(1, 2);
}
```

the alias goes on the left and the module on the right, so read it as "`m` is `math`". once you alias something, only the alias exists. after `import m :: math;` the name `math` isn't bound anymore.

aliases are also how you import two modules that share a last segment (`a/util` and `b/util`), because both would otherwise bind `util`.

### module rules

- **one file is one module.** `import math;` loads `math.iglot` from the same directory as the importing file, and `import @/math;` loads it from the root.
- **each module is loaded once.** if two files import the same module, they share it, even if one writes the path as a bare import and the other uses `@/`. its top-level variables are initialized once, before the importing module's own.
- **everything at the top level is importable** (functions, variables and structs). visibility modifiers are planned.
- **no import cycles.** if `a` imports `b` and `b` imports `a`, the compiler tells you and shows the chain.
- **a module is a namespace, not a value.** `x ::= math;` is an error. always use it as `math.something`.
- **missing names are errors.** `math.nope` tells you the module has no such member, and importing a file that doesn't exist tells you the module can't be found.
- **two imports can't bind the same name.** alias one of them.
- **built-ins need no import.** `println#` and friends belong to the compiler, not to any module.
- **only functions and variables are reachable through a module for now.** using another module's struct as a type (`math.Vec`) isn't supported yet.

## arrays

arrays have a fixed size and are zero-indexed. `[5]int` means "five ints". you read an element with `.[i]`:

```iglot
module main;

fn main() void: {
  a ::= [3]int{ 1, 2, 3 };          -- array literal

  x :: [5]int = { 10, 20, 30, 40, 50 };
  println#({ x.[2] });              -- 30
}
```

yes, there's a dot before the bracket. it's `.[i]`, not `[i]`.

### bare braces

here's the thing i said i'd come back to. a pair of braces `{ ... }` on its own doesn't mean anything until the compiler knows what you're building. **the declared type decides** whether it becomes an array or a struct:

```iglot
module main;

fn main() void: {
  array :: [3]int = {
    1,
    2,
    3,
  };
}
```

the left side says `[3]int`, so the braces on the right are an array. trailing commas are allowed, so adding an element never means touching the line before it.

## structs

### declaring

declare a struct with named, typed members:

```iglot
module main;

struct Person: {
  name :: string,
  age :: int,
}

fn main() void: {}
```

### creating

create one with the same bare braces, this time with `.field = value` entries:

```iglot
module main;

struct Person: {
  name :: string,
  age :: int,
}

fn main() void: {
  p :: Person = {
    .name = "Bob",
    .age = 30,
  };
}
```

### reading and writing members

`p` is declared as a `Person`, so the compiler knows those braces build a struct. read and write members with a dot:

```iglot
module main;

struct Person: {
  name :: string,
  age :: int,
}

fn main() void: {
  p :: Person = {
    .name = "Bob",
    .age = 30,
  };

  println#({ p.name });   -- Bob
  p.name = "Alice";
}
```

## nullables

put `?` in front of a type to allow `null`, and use `.?` to unwrap:

```iglot
module main;

struct Person: {
  name :: string,
  age :: int,
}

fn main() void: {
  p :: ?Person = {
    .name = "Bob",
    .age = 30,
  };

  println#({ p.?, p.?.name }); -- unwrap the value, or a member through it
}
```

unwrapping a `null` crashes the program:

```iglot
module main;

struct Person: {
  name :: string,
  age :: int,
}

fn main() void: {
  p :: ?Person = {
    .name = "Bob",
    .age = 30,
  };

  p = null;
  println#({ p.? }); -- Crash!!! (unwrapping null)
}
```

so check first:

```iglot
module main;

struct Person: {
  name :: string,
  age :: int,
}

fn main() void: {
  p :: ?Person = {
    .name = "Bob",
    .age = 30,
  };

  if p != null: {
    println#({ p.?.name });
  }
}
```

checking first works, but it gets tedious. there's a shorter way.

### defaulting with or_else

`left or_else right` is `left` if it isn't `null`, and `right` otherwise. the result has the unwrapped type and can never crash:

```iglot
module main;

fn main() void: {
  maybe :: ?int = null;
  value ::= maybe or_else 42;   -- 42
  println#({ value });
}
```

the right side only runs when the left side is `null`. the left side has to be nullable, and the right side has to match the unwrapped type, so `5 or_else 1` and `?int or_else "hi"` are both errors.

### bailing out with or_else

the right side is also allowed to leave instead of producing a value. since `return` and `break` are expressions, you can bail out right where the `null` shows up:

```iglot
module main;

fn read_number() int: {
  n ::= parse_to_int#(prompt#("Enter a number: ")) or_else return -1;
  return n * 2;
}

fn main() void: {
  loop: {
    n ::= parse_to_int#(prompt#("Number (anything else stops): ")) or_else break;
    println#({ "Got:", n });
  }
}
```

after the `or_else`, `n` is a plain `int`, because the only way past that line is a non-null value.

`return` and `break` aren't the only ways out. `continue` works, and so does [`prop`](#block-expressions-and-prop), which leaves a block with a value. a right side that leaves is always fine, whatever the left side's type is. only a right side that actually produces a value has to match.

so that's nullables. `?` lets a type be `null`, `!= null` or `or_else` deals with it, and `.?` unwraps it when you're sure it isn't.

## built-ins

built-ins are called with a `#` after the name. here's the list so far, with each one's type:

```iglot
module main;

fn main() void: {
  println#({ "Hello, World!" }); -- fn ([UNBOUNDED]any) void
  print#({ "Hello!", "Bye!" }); -- fn ([UNBOUNDED]any) void
  prompt#("Say something! "); -- fn (string) string

  parse_to_int#("123"); -- fn (string) ?int
  parse_to_wideint#("123"); -- fn (string) ?wideint
  parse_to_float#("3.14"); -- fn (string) ?float
  parse_to_double#("3.1415926535"); -- fn (string) ?double

  fetch#("https://example.com"); -- fn (string) ?FetchResult

  type_of#(123); -- fn (any) string
}
```

a few things stand out:

- `println#` and `print#` take any number of values of any type, which is why you hand them a braced group.
- `prompt#` shows a message and gives back what the user typed, as a `string`.
- the `parse_to_*` functions turn strings into numbers. they return a nullable, so bad input gives `null`. `or_else` is the usual way to handle that.
- `fetch#` returns a nullable `?FetchResult`, so a failed request is handled with the nullable rules above.
- `type_of#` gives you a type's name as a `string`.

## reading compiler errors

you'll see a few types in error messages that you can't write yourself:

| Type     | Purpose                                                                        |
| -------- | ------------------------------------------------------------------------------ |
| `any`    | Used by built-ins that accept any non-void type                                |
| `err`    | Poison type for declarations that failed, which prevents cascading type errors |
| `number` | Special type used for error messages                                           |

`err` is the useful one to know about. when a declaration fails to type-check, the compiler marks it `err`, so everything that depends on it doesn't spit out its own pile of follow-up errors. if you get one real error and no avalanche, that's why.

## putting it together

a small program using most of what we covered: two modules, a struct, a nullable, a function, a loop, and a few built-ins. first, a tiny helper module:

```iglot
-- math.iglot
module math;

fn add(a :: int, b :: int) int: {
  return a + b;
}
```

and the main file, which uses it:

```iglot
-- main.iglot
module main;

import math;

struct Counter: {
  name :: string,
  total :: int,
}

fn describe(c :: Counter) void: {
  println#({ c.name, "total:", c.total });
}

fn main() void: {
  c :: Counter = {
    .name = "session",
    .total = 0,
  };

  loop: {
    n ::= parse_to_int#(prompt#("add a number (anything else stops): ")) or_else break;
    c.total = math.add(c.total, n);
    describe(c);
  }

  println#({ "final:", c.total });
}
```

here's what's going on, top to bottom:

- `import math;` pulls in the helper, and `math.add` is how we reach it.
- `Counter` is a struct, and the bare braces in `main` become one because `c` is declared as a `Counter`.
- `prompt#` asks for input, and `parse_to_int#` turns it into a `?int`.
- `or_else break` is the nullable story in one line. a number keeps the loop going, anything else leaves it, and `n` is a plain `int` after that line either way.
- `println#` takes a braced group, so mixing strings and ints in one call is fine.

type `1`, `2`, `3`, then `lol`, and it prints the running total after each number, then the final one.

## where to go from here

that's the whole language as it stands today. if you want something to keep open while you write code, the cheatsheet has everything above in a denser form. the full tour is in the repo at `docs/tour.md`, and the source is [on codeberg](https://git.caelondev.net/repos/iglot) if you want to see how any of this is built.

things that are coming:

- more loops, so you stop building counters out of `loop` and `break`
- visibility modifiers, since everything at the top level is importable right now
- using another module's struct as a type (`math.Vec`)

if you hit a bug or something in the compiler errors confuses you, open an issue. the language is small enough that i'd rather fix a rough edge than document around it.

thanks for reading, and have fun breaking it.

> (P.S. i'll try to keep updating this post everytime theres a new iglot update :3)
