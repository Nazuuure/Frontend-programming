import { describe, expect, test } from 'vitest'
import {
	addImageObject,
	addTextObject,
	moveObject,
	removeObject,
	resizeObject,
	updateTextObjectStyle,
} from '../functions/objects.js'
import { createPresentation } from '../functions/presentation.js'
import { checkImmutable } from './checkImmutable.test.ts'

const text = {
	content: 'Hello World!',
	x: 10,
	y: 20,
	width: 100,
	height: 100,
	fontFamily: 'sans-serif',
	fontSize: 14,
	fontColor: '#000000',
}

function emptySlide() {
	return createPresentation('Original').slides[0]
}

describe('Object', () => {
	test('adds text', () => {
		const result = checkImmutable(emptySlide(), s => addTextObject(s, text))
		expect(result.objects).toStrictEqual([
			{ type: 'text', ...text, id: expect.any(String) },
		])
	})

	test('adds an image', () => {
		const size = { width: 100, height: 100 }
		const position = { x: 10, y: 20 }
		const result = checkImmutable(emptySlide(), s =>
			addImageObject(s, 'photo.png', size, position),
		)
		expect(result.objects).toStrictEqual([
			{
				type: 'image',
				imageUrl: 'photo.png',
				...size,
				...position,
				id: expect.any(String),
			},
		])
	})

	test('removes an object', () => {
		const slide = addTextObject(emptySlide(), text)
		const result = checkImmutable(slide, s => removeObject(s, s.objects[0].id))
		expect(result.objects).toStrictEqual([])
	})

	test('moves an object to zero coordinates', () => {
		const slide = addImageObject(
			emptySlide(),
			'photo.png',
			{},
			{ x: 100, y: 50 },
		)
		const result = checkImmutable(slide, s =>
			moveObject(s, s.objects[0].id, { x: 0, y: 0 }),
		)
		expect(result.objects).toStrictEqual([{ ...slide.objects[0], x: 0, y: 0 }])
	})

	test('resizes an object', () => {
		const slide = addTextObject(emptySlide(), text)
		const size = { width: 50, height: 60 }
		const result = checkImmutable(slide, s =>
			resizeObject(s, s.objects[0].id, size),
		)
		expect(result.objects).toStrictEqual([{ ...slide.objects[0], ...size }])
	})

	test('updates text style', () => {
		const slide = addTextObject(emptySlide(), text)
		const styles = { fontFamily: 'Roboto', fontSize: 11, fontColor: '#FF00FF' }
		const result = checkImmutable(slide, s =>
			updateTextObjectStyle(s, s.objects[0].id, styles),
		)
		expect(result.objects).toStrictEqual([{ ...slide.objects[0], ...styles }])
	})
})
