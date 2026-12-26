# busy-clawd

A small Clawd who stands on the message box in the Claude desktop app and acts out what Claude is doing. Your colours, fonts and panels stay exactly as they are.

![Clawd thinks, edits code, writes a reply, works beside three helpers, sends one a paper plane and celebrates](docs/response.gif)

<sub>His real size next to the message box. The pictures further down are enlarged.</sub>

> Fan-made. Not made, endorsed or supported by Anthropic. Clawd and the Claude logo belong to Anthropic.

## Wardrobe

This is a fork of [samyin999/busy-clawd](https://github.com/samyin999/busy-clawd), who made him and all his animations at work. It adds clothes, snacks and a calendar.

![Clawd celebrates Christmas, New Year, Tet, Chinese New Year and more](docs/festivals.gif)

![Two dozen of his outfits, and minis in festive hats](docs/wardrobe.png)

- **Working hours** (Monday to Friday, 9:00 to 18:00): a suit, now and then with a monocle, a moustache or a bowler hat.
- **Late** (22:00 to 7:00): pyjamas.
- **The rest of the time:** whatever he fancies, from a Hawaiian shirt to a duck on his head.
- **When the work goes on and on** he gets hungry: ice cream, satay, banh mi or durian in his free hand, or bubble gum when he needs both. The minis nibble too.
- **On a festival** he dresses up, his minis get hats for it, and between jobs he decorates a tree, flies a kite, watches a lion dance…

It is partly luck, so he is rarely the same twice. He goes by your computer's clock, looks nothing up online, and only changes out of sight behind the message box.

<details>
<summary><b>His calendar</b></summary>

| When | What |
|---|---|
| 1 to 7 January | New Year, with the year on his glasses. Four minis spell it |
| January or February | Thaipusam, the Kitchen Gods, Tet, Chinese New Year up to the Lantern Festival |
| 14 February, 8 and 14 March | Valentine's Day, Women's Day, Pi Day |
| Spring | Hari Raya Puasa, April Fools' Day, Good Friday, Easter, Qingming, the Hung Kings |
| 30 April, 1 May | Reunification Day, Labour Day |
| May and June | Vesak, Hari Raya Haji, Children's Day, Awal Muharram, the Agong's birthday, Dragon Boat |
| July and August | 27 July, Cat Day, Singapore's National Day, Qixi, Maulidur Rasul, Vu Lan, Merdeka |
| September | Vietnam's National Day, Teachers' Day (10 September, and 20 November), Programmers' Day, Mid-Autumn, Malaysia Day, Pirate Day |
| October | China's National Day, Vietnamese Women's Day, Deepavali, Halloween |
| 24 November | Vietnam's Culture Day |
| December | the winter solstice, Christmas from the first to the 27th, New Year's Eve |

These are the public holidays of Vietnam, Singapore, Malaysia (the federal ones) and China, and some that are only for fun. The dates that move are the official ones for 2027. From 2028 to 2031 they are worked out, and the Muslim and Hindu ones may be a day off. After that only the fixed ones are left, until someone adds to the list in `hooks/festivals.ts`. Good Friday, Qingming and 27 July are quiet days, without jokes.

</details>

His hours are at the top of `hooks/wardrobe.ts`.

## Install

**In the desktop app:** click **+** next to the message box, then **Plugins**, then **Add marketplace**. Enter `karmiphuc/busy-clawd`, then choose **Add plugin**.

**From a command line:**

```
claude plugin install busy-clawd --marketplace karmiphuc/busy-clawd
```

**To update him**, run these two, then restart Claude:

```
claude plugin marketplace update busy-clawd
claude plugin update busy-clawd
```

**To remove him:** `claude plugin uninstall busy-clawd`

## While Claude works

<table>
<tr>
<td align="center" width="33%"><img src="docs/thinking.gif" alt="Clawd stands under a thought bubble"><br><b>Your message arrives</b><br>He thinks on his feet</td>
<td align="center" width="33%"><img src="docs/command.gif" alt="Clawd hops from key to key on a giant laptop with a terminal"><br><b>Running a command</b><br>A terminal</td>
<td align="center" width="33%"><img src="docs/edit.gif" alt="A red line of code is swapped for a green one"><br><b>Editing a file</b><br>Red line out, green line in</td>
</tr>
<tr>
<td align="center"><img src="docs/read.gif" alt="A highlighted line moves down a page"><br><b>Reading or searching</b><br>A highlighted line</td>
<td align="center"><img src="docs/web.gif" alt="A web page loads and scrolls"><br><b>Browsing the web</b><br>Pages loading</td>
<td align="center"><img src="docs/thinking-again.gif" alt="Clawd sits at his desk under a thought bubble"><br><b>Thinking partway through</b><br>His work waits on the screen</td>
</tr>
<tr>
<td align="center"><img src="docs/reply.gif" alt="Clawd types behind a laptop and a page fills with lines"><br><b>Writing a reply</b><br>A page filling up</td>
<td align="center"><img src="docs/compact.gif" alt="Clawd hops on a soft laptop and squashes lines of text into one"><br><b>Compacting the conversation</b><br>Batch after batch, squashed flat</td>
<td align="center"><img src="docs/done.gif" alt="Clawd leaves his desk, hops twice with a few sparks and smiles"><br><b>Finished</b><br>Two small hops</td>
</tr>
</table>

Each response gets one of five computers at random, and he keeps it until the work is over, even if you interrupt.

## With subagents and other sessions

<table>
<tr>
<td align="center" width="50%"><img src="docs/agents.gif" alt="Three mini Clawds with laptops pop up, work, hop and leave"><br><b>Running subagents</b><br>A mini for each one, up to five</td>
<td align="center" width="50%"><img src="docs/failed.gif" alt="A mini's laptop shows a red cross, it shrugs and ducks away"><br><b>A subagent fails</b><br>Its laptop gives out. If you stopped it, the screen just goes dark</td>
</tr>
<tr>
<td align="center"><img src="docs/plane.gif" alt="A paper plane glides over two minis to the third, which reads it"><br><b>Messaging a subagent</b><br>A paper plane…</td>
<td align="center"><img src="docs/screens.gif" alt="A mini's face appears on Clawd's screen, and his on the mini's laptop"><br><b>Messaging a subagent</b><br>…or a call, taking turns</td>
</tr>
<tr>
<td align="center"><img src="docs/letter-out.gif" alt="Another small Clawd appears on the screen and takes a letter through the glass"><br><b>Messaging another session</b><br>A letter goes in through the screen</td>
<td align="center"><img src="docs/letter-in.gif" alt="A letter comes out through the screen and Clawd reads it"><br><b>Hearing from another session</b><br>A letter comes out</td>
</tr>
</table>

## The rest of the time

<table>
<tr>
<td align="center" width="33%"><img src="docs/background.gif" alt="Clawd hums beside a small terminal, which ends with a green tick"><br><b>A command still running</b><br>A small terminal stays on</td>
<td align="center" width="33%"><img src="docs/offline.gif" alt="A signal on the screen never gets through"><br><b>No connection</b><br>He keeps trying</td>
<td align="center" width="33%"><img src="docs/usage.gif" alt="Clawd in a nightcap sips cocoa"><br><b>Out of usage</b><br>Nightcap and cocoa</td>
</tr>
<tr>
<td align="center"><img src="docs/idle.gif" alt="A butterfly visits Clawd"><br><b>Waiting for you</b><br>One of 24 small idles, every 40 seconds or so</td>
<td align="center"><img src="docs/asleep.gif" alt="Clawd sleeps standing up"><br><b>Five quiet minutes</b><br>He falls asleep</td>
<td align="center"><img src="docs/click.gif" alt="Clawd is clicked, smiles and waves"><br><b>You click him</b><br>A smile and a wave. The minis do it too</td>
</tr>
</table>

<details>
<summary><b>See all 24 idles</b></summary>
<br>

![All 24 idles, each with its name](docs/idles.gif)

</details>

## Good to know

- **Desktop app only:** he appears in local sessions in the Code tab, not in the terminal or on mobile.
- **He hides while Claude asks you something**, because the app hides that spot.
- **He keeps up:** he finishes the movement he is in before the next thing, within about half a second.
- **Narrow windows** show fewer minis, and **reduced motion** keeps him still.
- He needs Claude Code 2.1.334 or newer. On an older one he just doesn't appear.
- Made and tested on Windows 11 with Claude Code 2.1.358. He is sharpest at 150% display scaling.

<details>
<summary><b>The small print</b></summary>

- **Subagents:** he carries on with his own work beside them. While he only waits, his screen has a bar for each one, up to about 15.
- **Messages** play for about three seconds, and then his work goes on from where it was. Only one that went through is shown, and he puts it away early if something else comes up. If several letters come at once, one is shown, and none while he is out of usage or compacting. If there is no room to see a mini, its face on his screen has to do.
- **No connection** shows from the second failed try in a row, or eight seconds after a single one. If Claude Code gives up, he stays at his desk for half a minute, as he does when you interrupt.
- **The nightcap** is only for a usage window of your account that is full. A limit that Claude Code doesn't report as a full window, such as one for a single model, looks like an interruption.
- **The small terminal** also covers commands that Claude Code moves to the background itself. It ends with a green tick, or a red cross if the command failed. If nothing has been heard of a command for two hours it goes dark, and it comes back after the next response if the command does still run.
- **Compacting** shows for `/compact`, for the compaction Claude Code does by itself, and for one a mod asks for, but not for a subagent's own. With something else to do he is off the laptop within about a second.
- **On a very busy computer** the app can lose his drawing, because it gives mods' drawings the lowest priority. He holds still while things are slow, and if he is lost he comes back by himself, a second or two later at first.

</details>

## Privacy

He sees **what kind** of thing Claude is doing, never what you or Claude write. He opens no files, uses no network, has no dependencies, and keeps only what he is doing now, in the session's own state.

<details>
<summary><b>Exactly what he uses</b></summary>

Mods run code with your permissions, so here is the whole list:

- the names of the tools Claude calls, and whether it is thinking, writing or using a tool. He follows only a few of them from start to finish: commands, subagents and messages to other sessions. The rest never pass through him, so they work exactly as they do without him
- when a response starts and ends, and whether you or a finished agent started it
- the ids and status of subagents, and how each one ended
- that a request to Claude failed and is being tried again, and what kind of error ended a response
- that a message is being sent or has arrived, and whether it is for one of Claude's own subagents: only the name it is sent to, whether it got there, and the first word of the note Claude Code puts around one that arrives are looked at, never what it says
- that the conversation is being compacted, and whether that worked, or that another one takes its place, such as after `/clear`
- how full your account's usage windows are, only after an error that says a limit was reached
- that the app lost his drawing, so that he can come back
- the ids of commands running in the background, and whether each one finished, failed or was stopped. When one ends, Claude Code writes itself a note, and only the id and the status at the top of it are looked at

</details>

<details>
<summary><h2>Working on him</h2></summary>

```
claude --plugin-dir .          # try your copy
claude plugin validate .
claude plugin test .
```

| File | What's in it |
|---|---|
| `hooks/register.tsx` | follows the session and places him on the message box |
| `hooks/acts.ts` | which tool gets which screen |
| `hooks/motion.ts` | timing, movement and blinking |
| `hooks/scenes.ts` | the computers, screens, helpers and celebration |
| `hooks/cases.ts` | no connection, out of usage, a subagent that fails, a command left running, compacting |
| `hooks/mail.ts` | the planes, calls and letters |
| `hooks/post.ts` | when a message is played, and what cuts it short |
| `hooks/idles.ts` | the 24 idles |
| `hooks/wardrobe.ts` | his hours, his clothes, hats and glasses, and those of the minis |
| `hooks/festivals.ts` | the calendar |
| `hooks/parties.ts` | what he does on festivals, and a few more ways to pass the time |
| `hooks/snacks.ts` | what he eats at his desk |
| `hooks/art.ts` | small pictures, spelled out in letters |
| `hooks/pixels.ts` | colours, sizes and drawing |
| `hooks/clicks.ts` | how he and the minis answer a click |
| `hooks/clawd.tsx` | draws each frame and hears clicks |

</details>

## Licence

The code is [MIT](LICENSE). That doesn't cover the Clawd character or the Claude logo, which are Anthropic's.
